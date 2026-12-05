import "server-only";
import { DateTime } from "luxon";
import type { LanguageModel } from "ai";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { db as defaultDb, type Db } from "@/lib/db";
import { ENGINE_VERSION } from "@/lib/astro/natal";
import type { YearForecast } from "@/lib/forecast/year";
import { cachedForecast } from "@/lib/forecast/cache";
import { KEY_TRANSITS } from "@/lib/plans";
import type { Person } from "@/lib/people/types";
import { findPerson } from "@/lib/people/repository";
import { findReading, saveReading, type ReadingKey } from "@/lib/readings/repository";
import { refOf, type JobOf, type ReadingJob, type ReadingKind } from "@/lib/readings/kinds";
import { voiceIssues } from "@/lib/voice/rules.mjs";
import { factsBuilder } from "./facts";
import { interpretDay, interpretMonth, interpretPeriodTheme, interpretTransit, interpretWeek, interpretYear, type Context } from "./interpret";
import { llmChoice } from "@/lib/settings/repository";
import { languageModel, providerConfig, type ProviderProblem } from "./provider";
import type { DaySummaryText, PeriodSummaryText, PeriodThemeText, TransitReadingText } from "./schemas";

/*
 * Readings on demand. Each one is written once, checked against the voice rules (with one rewrite when it
 * breaks them), stored, and served from the database from then on. Its language is the one on screen when it is asked for (ADR 0005).
 */

export type ReadingResult<T> = { ok: true; reading: T; cached: boolean } | { ok: false; problem: ProviderProblem | "notFound" };

/**
 * How a reading is asked for. `regenerate` writes a new one even when one is stored; the stored one is only
 * replaced once the new one is saved, so a failed call leaves it in place. Tests swap the database,
 * environment and model, so they never call a provider.
 */
export type Options = { regenerate?: boolean; db?: Db; env?: Record<string, string | undefined>; model?: LanguageModel };

/** Every string of a reading, for the voice check. */
const textsOf = (r: Text) =>
  "positives" in r
    ? [r.summary, ...r.positives, ...r.negatives, ...r.attention, ...r.opportunities]
    : "body" in r
      ? [r.theme, r.body, ...r.focus, ...r.avoid, ...(r.days ?? []).map((d) => d.text)]
      : "summary" in r
        ? [r.summary]
        : [r.theme];

/** Each passage that breaks a voice rule, quoted with the rules it breaks. */
const voiceFeedback = (texts: string[]) =>
  texts.flatMap((text) => {
    const issues = voiceIssues(text);
    return issues.length ? [`"${text}" (${issues.join(", ")})`] : [];
  });

/** Every kind of text the LLM writes. */
type Text = TransitReadingText | PeriodSummaryText | PeriodThemeText | DaySummaryText;

/** The plan a reading belongs to, and the language it is written in: the one on screen when it is asked for. */
export type Plan = { personId: string; year: number; locale: Locale };

/**
 * Writes or serves the reading `job` asks for. `prepare` builds its facts and returns the call that writes it, or
 * null when the plan has no such reading (a transit outside it, month 13); the reference comes from the registry.
 */
async function reading<T extends Text>(
  { personId, year, locale }: Plan,
  job: ReadingJob,
  options: Options,
  prepare: (args: { person: Person; forecast: YearForecast; locale: Locale }) => ((ctx: Context) => Promise<T>) | null,
): Promise<ReadingResult<T>> {
  const db = options.db ?? defaultDb();
  const person = findPerson(db, personId);
  if (!person?.planYears.includes(year)) return { ok: false, problem: "notFound" };

  const run = prepare({ person, forecast: cachedForecast(person, year), locale });
  if (!run) return { ok: false, problem: "notFound" };

  const key: ReadingKey = { personId, year, locale, kind: job.kind, ref: refOf(job, year) };
  const stored = options.regenerate ? null : findReading<T>(db, key, ENGINE_VERSION);
  if (stored) return { ok: true, reading: stored, cached: true };

  const config = providerConfig(options.env, llmChoice(db));
  const model = options.model ?? (config.ok ? languageModel(config) : null);
  if (!model) return { ok: false, problem: config.ok ? "unknownProvider" : config.problem };
  const usage = { inputTokens: 0, outputTokens: 0 };
  const ctx: Context = {
    model,
    locale,
    goals: person.goals,
    onUsage: (u) => {
      usage.inputTokens += u.inputTokens ?? 0;
      usage.outputTokens += u.outputTokens ?? 0;
    },
  };

  let result = await run(ctx);
  const feedback = voiceFeedback(textsOf(result));
  // One rewrite at most: a second slip is rare, and the reader still gets a reading instead of an error
  if (feedback.length) result = await run({ ...ctx, feedback });

  const saved = saveReading(db, key, result, { engineVersion: ENGINE_VERSION, model: config.ok ? config.model : "mock", usage });
  // The person or plan was deleted while the reading was being written
  if (!saved) return { ok: false, problem: "notFound" };
  return { ok: true, reading: result, cached: false };
}

export function transitReading(plan: Plan, cycleId: string, options: Options = {}) {
  return reading<TransitReadingText>(plan, { kind: "transit", ref: cycleId }, options, ({ person, forecast, locale }) => {
    const scored = forecast.transits.find((s) => s.cycle.id === cycleId);
    if (!scored) return null;
    const facts = factsBuilder(forecast, person.city.tz, getDictionary(locale)).transit(scored);
    return (ctx) => interpretTransit(facts, ctx);
  });
}

export function yearSummary(plan: Plan, options: Options = {}) {
  return reading<PeriodSummaryText>(plan, { kind: "year" }, options, ({ person, forecast, locale }) => {
    const facts = factsBuilder(forecast, person.city.tz, getDictionary(locale)).year(forecast.transits.slice(0, KEY_TRANSITS));
    return (ctx) => interpretYear(facts, ctx);
  });
}

export function monthSummary(plan: Plan, month: number, options: Options = {}) {
  return reading<PeriodSummaryText>(plan, { kind: "month", month }, options, ({ person, forecast, locale }) => {
    if (month < 1 || month > 12) return null;
    const facts = factsBuilder(forecast, person.city.tz, getDictionary(locale)).month(month);
    return (ctx) => interpretMonth(facts, ctx);
  });
}

export function periodTheme(plan: Plan, index: number, options: Options = {}) {
  return reading<PeriodThemeText>(plan, { kind: "period", index }, options, ({ person, forecast, locale }) => {
    const facts = factsBuilder(forecast, person.city.tz, getDictionary(locale)).period(index);
    return facts && ((ctx) => interpretPeriodTheme(facts, ctx));
  });
}

/** A real calendar date written as yyyy-mm-dd ("2027-02-31" is not one), or null. */
function calendarDate(iso: string) {
  const date = DateTime.fromISO(iso);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && date.isValid ? date : null;
}

/** The week starting on Sunday `start` (yyyy-mm-dd), like the calendar, when any of its days falls in the plan's year. */
export function weekSummary(plan: Plan, start: string, options: Options = {}) {
  return reading<PeriodSummaryText>(plan, { kind: "week", start }, options, ({ person, forecast, locale }) => {
    if (calendarDate(start)?.weekday !== 7) return null;
    const facts = factsBuilder(forecast, person.city.tz, getDictionary(locale)).week(start);
    if (!facts.from.startsWith(String(plan.year)) && !facts.until.startsWith(String(plan.year))) return null;
    return (ctx) => interpretWeek(facts, ctx);
  });
}

/** One day of the plan's year (yyyy-mm-dd), in one or two sentences. */
export function daySummary(plan: Plan, date: string, options: Options = {}) {
  return reading<DaySummaryText>(plan, { kind: "day", date }, options, ({ person, forecast, locale }) => {
    if (calendarDate(date)?.year !== plan.year) return null;
    const facts = factsBuilder(forecast, person.city.tz, getDictionary(locale)).day(date);
    return (ctx) => interpretDay(facts, ctx);
  });
}

/** How each kind of reading is written. Typed over the registry, so a kind added there must be added here. */
const GENERATORS: { [K in ReadingKind]: (plan: Plan, job: JobOf<K>, options: Options) => Promise<ReadingResult<Text>> } = {
  year: (plan, _job, options) => yearSummary(plan, options),
  period: (plan, { index }, options) => periodTheme(plan, index, options),
  transit: (plan, { ref }, options) => transitReading(plan, ref, options),
  month: (plan, { month }, options) => monthSummary(plan, month, options),
  week: (plan, { start }, options) => weekSummary(plan, start, options),
  day: (plan, { date }, options) => daySummary(plan, date, options),
};

/** Writes or serves any one reading, as the readings route asks for it. */
export function readingFor(plan: Plan, job: ReadingJob, options: Options = {}) {
  return (GENERATORS[job.kind] as (plan: Plan, job: ReadingJob, options: Options) => Promise<ReadingResult<Text>>)(plan, job, options);
}
