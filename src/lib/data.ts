import "server-only";
import { connection } from "next/server";
import type { Locale } from "@/i18n/config";
import { signOf } from "@/lib/astro/symbols";
import { natalChart } from "@/lib/astro/natal";
import { db } from "@/lib/db";
import { findPerson, listPeople as listPeopleRows } from "@/lib/people/repository";
import { getDictionary } from "@/i18n/dictionaries";
import { cachedForecast } from "@/lib/forecast/cache";
import { planView, type StoredReadings } from "@/lib/forecast/plan-view";
import { ENGINE_VERSION } from "@/lib/astro/natal";
import { KEY_TRANSITS } from "@/lib/plans";
import { findReading, periodRef, planLocale, type ReadingKey } from "@/lib/readings/repository";
import { providerConfig } from "@/lib/brain/provider";
import { estimateCost } from "@/lib/brain/pricing";
import type { PeriodSummaryText, PeriodThemeText, TransitReadingText } from "@/lib/brain/schemas";

/*
 * The only place pages read data from. People come from the local database and charts from the engine.
 * Plans come from the forecast layer. Every read waits for a request (connection()), because
 * the database changes at runtime and must never be frozen into a prerendered page.
 */

export async function listPeople() {
  await connection();
  return listPeopleRows(db()).map((person) => ({ person, sunSign: signOf(natalChart(person).points.find((p) => p.id === "sun")!.longitude) }));
}

export async function getPerson(id: string) {
  await connection();
  const person = findPerson(db(), id);
  return person ? { person, chart: natalChart(person) } : null;
}

/** A reading the plan still lacks, in the form the readings route expects. */
export type ReadingJob = { kind: "year" } | { kind: "period"; index: number } | { kind: "transit"; ref: string } | { kind: "month"; month: number };

export async function getPlan(personId: string, year: number, locale: Locale) {
  await connection();
  const database = db();
  const person = findPerson(database, personId);
  const readingLocale = planLocale(database, personId, year);
  if (!person?.planYears.includes(year) || !readingLocale) return null;

  const forecast = cachedForecast(person, year);
  const key = (kind: ReadingKey["kind"], ref: string): ReadingKey => ({ personId, year, locale: readingLocale, kind, ref });
  const stored: StoredReadings = {
    transit: (id) => findReading<TransitReadingText>(database, key("transit", id), ENGINE_VERSION),
    year: () => findReading<PeriodSummaryText>(database, key("year", String(year)), ENGINE_VERSION),
    period: (i) => findReading<PeriodThemeText>(database, key("year", periodRef(year, i)), ENGINE_VERSION),
    month: (m) => findReading<PeriodSummaryText>(database, key("month", `${year}-${String(m).padStart(2, "0")}`), ENGINE_VERSION),
  };

  // The first batch: the year and the theme of each of its parts, its key transits and the twelve months.
  // Other transits are written when opened
  const missing: ReadingJob[] = [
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
  const provider = providerConfig();

  return {
    person,
    ...planView(forecast, person.city.tz, getDictionary(locale), stored),
    readings: {
      missing,
      provider: provider.ok ? { ok: true as const, model: provider.model } : { ok: false as const, problem: provider.problem },
      estimate: provider.ok ? estimateCost(provider.model, missing.length) : null,
    },
  };
}
