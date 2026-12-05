import "server-only";
import { cache } from "react";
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
import { periodRef, planLocale, planReadings } from "@/lib/readings/repository";
import { providerConfig } from "@/lib/brain/provider";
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
  const readingLocale = planLocale(database, personId, year);
  if (!person?.planYears.includes(year) || !readingLocale) return null;

  const forecast = cachedForecast(person, year);
  const find = planReadings(database, { personId, year, locale: readingLocale }, ENGINE_VERSION);
  const stored: StoredReadings = {
    transit: (id) => find<TransitReadingText>("transit", id),
    year: () => find<PeriodSummaryText>("year", String(year)),
    period: (i) => find<PeriodThemeText>("year", periodRef(year, i)),
    month: (m) => find<PeriodSummaryText>("month", `${year}-${String(m).padStart(2, "0")}`),
    week: (start) => find<PeriodSummaryText>("week", start),
    day: (date) => find<DaySummaryText>("day", date),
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
      // What keeps readings from being written (no key, no model), or null when they can be
      problem: provider.ok ? null : provider.problem,
    },
  };
}
