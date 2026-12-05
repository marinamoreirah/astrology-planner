import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import type { Locale } from "@/i18n/config";
import { addDays, isoOf, weekStartOf } from "@/lib/format";
import { signOf } from "@/lib/astro/symbols";
import { natalChart } from "@/lib/astro/natal";
import { db } from "@/lib/db";
import { findPerson, listPeople as listPeopleRows } from "@/lib/people/repository";
import { getDictionary } from "@/i18n/dictionaries";
import { cachedForecast } from "@/lib/forecast/cache";
import { planView, type StoredReadings } from "@/lib/forecast/plan-view";
import { ENGINE_VERSION } from "@/lib/astro/natal";
import { KEY_TRANSITS } from "@/lib/plans";
import { periodRef, planReadings } from "@/lib/readings/repository";
import { keysPresent, providerConfig } from "@/lib/brain/provider";
import { defaultModel, isProviderId } from "@/lib/brain/models";
import { appLocale, llmChoice, prices } from "@/lib/settings/repository";
import { usageByDay } from "@/lib/readings/repository";
import type { DaySummaryText, PeriodSummaryText, PeriodThemeText, TransitReadingText } from "@/lib/brain/schemas";

/*
 * The only place pages read data from. People come from the local database and charts from the engine.
 * Plans come from the forecast layer. Every read waits for a request (connection()), because
 * the database changes at runtime and must never be frozen into a prerendered page.
 */

export async function listPeople() {
  await connection();
  return listPeopleRows(db()).map((person) => ({ person, sunSign: signOf(natalChart(person).points.find((p) => p.id === "sun")!.longitude) }));
}

/** A person and their chart. Cached for the request, since a person's layout and page both read it. */
export const getPerson = cache(async (id: string) => {
  await connection();
  const person = findPerson(db(), id);
  return person ? { person, chart: natalChart(person) } : null;
});

/** A reading the plan still lacks, in the form the readings route expects. */
export type ReadingJob =
  | { kind: "year" }
  | { kind: "period"; index: number }
  | { kind: "transit"; ref: string }
  | { kind: "month"; month: number }
  | { kind: "week"; start: string }
  | { kind: "day"; date: string };

export async function getPlan(personId: string, year: number, locale: Locale) {
  await connection();
  const database = db();
  const person = findPerson(database, personId);
  if (!person?.planYears.includes(year)) return null;

  const forecast = cachedForecast(person, year);
  const find = planReadings(database, { personId, year, locale }, ENGINE_VERSION);
  const stored: StoredReadings = {
    transit: (id) => find<TransitReadingText>("transit", id),
    year: () => find<PeriodSummaryText>("year", String(year)),
    period: (i) => find<PeriodThemeText>("year", periodRef(year, i)),
    month: (m) => find<PeriodSummaryText>("month", `${year}-${String(m).padStart(2, "0")}`),
    week: (start) => find<PeriodSummaryText>("week", start),
    day: (date) => find<DaySummaryText>("day", date),
  };

  // The first batch: the year and the theme of each of its parts, its key transits and the twelve months.
  // Weeks and days join it when the person asks for them; otherwise each is written when opened
  const base: ReadingJob[] = [
    ...(stored.year() ? [] : [{ kind: "year" as const }]),
    ...forecast.periods.flatMap((_, index) => (stored.period(index) ? [] : [{ kind: "period" as const, index }])),
    ...forecast.transits
      .slice(0, KEY_TRANSITS)
      .filter((s) => !stored.transit(s.cycle.id))
      .map((s) => ({ kind: "transit" as const, ref: s.cycle.id })),
    ...Array.from({ length: 12 }, (_, i) => i + 1)
      .filter((m) => !stored.month(m))
      .map((month) => ({ kind: "month" as const, month })),
  ];
  const lastDay = isoOf(year, 12, 31);
  const weeks: ReadingJob[] = [];
  for (let start = weekStartOf(isoOf(year, 1, 1)); start <= lastDay; start = addDays(start, 7)) {
    if (!stored.week(start)) weeks.push({ kind: "week", start });
  }
  const days: ReadingJob[] = [];
  for (let date = isoOf(year, 1, 1); date <= lastDay; date = addDays(date, 1)) {
    if (!stored.day(date)) days.push({ kind: "day", date });
  }
  const provider = providerConfig(process.env, llmChoice(database));

  return {
    person,
    ...planView(forecast, person.city.tz, getDictionary(locale), stored),
    readings: {
      missing: { base, weeks, days },
      // What keeps readings from being written (no key, no model), or null when they can be
      problem: provider.ok ? null : provider.problem,
    },
  };
}

/** The language picked in the app, or null before the first run picks one. */
export async function getAppLocale() {
  await connection();
  return appLocale(db());
}

/** The provider and model in use, which keys are set (never the keys), and the prices typed in Settings. */
export async function getLlmSettings() {
  await connection();
  const database = db();
  const env = process.env;
  const choice = llmChoice(database);
  const config = providerConfig(env, choice);
  const provider = choice.provider ?? (isProviderId(env.LLM_PROVIDER) ? env.LLM_PROVIDER : "anthropic");
  return {
    // Whether the person has picked a provider in the app yet: the first run asks until they do
    chosen: !!choice.provider,
    provider,
    // The model in use, even while the key is missing, so the form starts from it
    model: choice.model || (provider === env.LLM_PROVIDER && env.LLM_MODEL?.trim()) || defaultModel(provider) || "",
    // What keeps readings from being written, or the model they are written with
    status: config.ok ? ({ ok: true, model: config.model } as const) : ({ ok: false, problem: config.problem } as const),
    keys: keysPresent(),
  };
}

/** Readings written per day, and the prices that turn their tokens into a cost. */
export async function getUsage() {
  await connection();
  const database = db();
  return { days: usageByDay(database), prices: prices(database) };
}
