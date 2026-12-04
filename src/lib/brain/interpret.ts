import "server-only";
import { generateText, Output, type LanguageModel, type LanguageModelUsage } from "ai";
import type { z } from "zod";
import type { Locale } from "@/i18n/config";
import type { DayFacts, MonthFacts, PeriodFacts, TransitFacts, WeekFacts, YearFacts } from "./facts";
import { systemPrompt } from "./methodology";
import {
  daySummarySchema,
  periodSummarySchema,
  periodThemeSchema,
  transitReadingSchema,
  type DaySummaryText,
  type PeriodSummaryText,
  type PeriodThemeText,
  type TransitReadingText,
} from "./schemas";

/*
 * One call per reading: the prompt of the reading's language as the system message, the facts as JSON,
 * and a schema the answer must match. The model is passed in, so tests run against a mock and never spend money.
 */

export type Context = {
  model: LanguageModel;
  locale: Locale;
  goals?: string;
  /** Problems found in a previous answer, which this call must fix. */
  feedback?: string[];
  /** Receives the tokens each call used, for cost tracking. */
  onUsage?: (usage: LanguageModelUsage) => void;
};

async function write<T>(schema: z.ZodType<T>, task: string, facts: unknown, { model, locale, goals, feedback, onUsage }: Context): Promise<T> {
  const parts = [task, `<facts>\n${JSON.stringify(facts, null, 2)}\n</facts>`];
  if (goals?.trim()) parts.push(`The person's goals for the year, in their own words:\n<goals>\n${goals.trim()}\n</goals>`);
  if (feedback?.length) {
    parts.push(`A previous answer broke these voice rules. Rewrite the passages involved and keep everything else:\n${feedback.map((f) => `- ${f}`).join("\n")}`);
  }
  const { output, usage } = await generateText({
    model,
    output: Output.object({ schema }),
    // The instructions are the same for every reading in a language, so Anthropic can serve them from cache
    instructions: { role: "system", content: systemPrompt(locale), providerOptions: { anthropic: { cacheControl: { type: "ephemeral" } } } },
    prompt: parts.join("\n\n"),
  });
  onUsage?.(usage);
  return output;
}

export function interpretTransit(facts: TransitFacts, ctx: Context): Promise<TransitReadingText> {
  return write(transitReadingSchema, "Write the reading for this transit.", facts, ctx);
}

export function interpretYear(facts: YearFacts, ctx: Context): Promise<PeriodSummaryText> {
  return write(periodSummarySchema, `Write the summary of the year ${facts.year}: its theme, how the key transits combine, and what to lean into or avoid.`, facts, ctx);
}

/** Asks for the advice tied to a date in `days` too, so the calendar can show it on that day. */
const DATED_ADVICE = (from: string, until: string) =>
  `Whenever a piece of advice is tied to one date, also list it in "days" with that date (between ${from} and ${until}), as a full sentence without the date: the calendar shows it on that day.`;

export function interpretMonth(facts: MonthFacts, ctx: Context): Promise<PeriodSummaryText> {
  return write(
    periodSummarySchema,
    `Write the summary of the month ${facts.month}: its theme, the transits and Moons that mark it, and what to lean into or avoid. ${DATED_ADVICE(facts.from, facts.until)}`,
    facts,
    ctx,
  );
}

export function interpretWeek(facts: WeekFacts, ctx: Context): Promise<PeriodSummaryText> {
  return write(
    periodSummarySchema,
    `Write the summary of the week from ${facts.from} to ${facts.until}: its theme, the transits and Moons that mark it, and what to lean into or avoid. Keep it shorter than a month summary. ${DATED_ADVICE(facts.from, facts.until)}`,
    facts,
    ctx,
  );
}

export function interpretDay(facts: DayFacts, ctx: Context): Promise<DaySummaryText> {
  return write(
    daySummarySchema,
    `Write the summary of ${facts.date} in one or two sentences: what the day holds and what it favors. Lead with what is specific to this day: a transit exact on it, a Moon phase, a station or a sign change. Long transits active for weeks are background: mention one only when nothing specific happens, in a few words, and never open with it. Do not state that nothing is exact.`,
    facts,
    ctx,
  );
}

export function interpretPeriodTheme(facts: PeriodFacts, ctx: Context): Promise<PeriodThemeText> {
  const span = facts.until ? `from ${facts.from} until ${facts.until}` : `from ${facts.from} to the end of ${facts.year}`;
  return write(
    periodThemeSchema,
    `Name the main theme of this part of ${facts.year}, ${span}, in one short phrase. Ground it in the house of the profection, the solar return and the strongest transits.`,
    facts,
    ctx,
  );
}
