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
import { missingJobs, refOf, type ReadingJob, type ReadingKind } from "@/lib/readings/kinds";
import { planReadings } from "@/lib/readings/repository";
import { transitRefs } from "@/lib/readings/transit-refs";
import { providerConfig } from "@/lib/brain/provider";
import { llmChoice } from "@/lib/settings/repository";
import type { DaySummaryText, PeriodSummaryText, PeriodThemeText, TransitReadingText } from "@/lib/brain/schemas";

/*
 * The only place pages read data from. People come from the local database and charts from the engine.
 * Plans come from the forecast layer. Every read waits for a request (connection()), because
 * the database changes at runtime and must never be frozen into a prerendered page.
 */

// The app's own choices (language, provider and model, usage) are read in their own module
export { getAppLocale, getLlmSettings, getUsage } from "@/lib/settings/data";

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

export async function getPlan(personId: string, year: number, locale: Locale) {
  await connection();
  const database = db();
  const person = findPerson(database, personId);
  if (!person?.planYears.includes(year)) return null;

  const forecast = cachedForecast(person, year);
  const { find: findRef, refs } = planReadings(database, { personId, year, locale }, ENGINE_VERSION);
  const transitRef = transitRefs(forecast.transits.map((s) => s.cycle), refs("transit"));
  const find = <T>(kind: ReadingKind, ref: string) => findRef<T>(kind, kind === "transit" ? transitRef(ref) : ref);
  const read = <T>(job: ReadingJob) => find<T>(job.kind, refOf(job, year));
  const stored: StoredReadings = {
    transit: (ref) => read<TransitReadingText>({ kind: "transit", ref }),
    year: () => read<PeriodSummaryText>({ kind: "year" }),
    period: (index) => read<PeriodThemeText>({ kind: "period", index }),
    month: (month) => read<PeriodSummaryText>({ kind: "month", month }),
    week: (start) => read<PeriodSummaryText>({ kind: "week", start }),
    day: (date) => read<DaySummaryText>({ kind: "day", date }),
  };

  const provider = providerConfig(process.env, llmChoice(database));

  return {
    person,
    ...planView(forecast, person.city.tz, getDictionary(locale), stored),
    readings: {
      missing: missingJobs(forecast, (kind, ref) => find(kind, ref) !== null),
      // What keeps readings from being written (no key, no model), or null when they can be
      problem: provider.ok ? null : provider.problem,
    },
  };
}
