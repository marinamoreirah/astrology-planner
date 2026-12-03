import type { Locale } from "@/i18n/config";
import { signOf } from "@/lib/astro/symbols";
import type { NatalChartView } from "@/lib/astro/types";
import type { CalendarData } from "@/components/astro/calendar";
import { getSampleData, SAMPLE_PERSON_ID, SAMPLE_YEAR } from "@/lib/mock/sample-data";

/*
 * The only place pages read data from. Today it serves the fictional sample chart; slice 1 replaces
 * these functions with the local SQLite repository and the calculation engine, without changing pages.
 */

export function listPeople(locale: Locale) {
  const { person, chart } = getSampleData(locale);
  return [{ person, sunSign: sunSignOf(chart) }];
}

export function getPerson(id: string, locale: Locale) {
  if (id !== SAMPLE_PERSON_ID) return null;
  const { person, chart, cities } = getSampleData(locale);
  return { person, chart, cities };
}

export function getPlan(personId: string, year: number, locale: Locale) {
  if (personId !== SAMPLE_PERSON_ID || year !== SAMPLE_YEAR) return null;
  const sample = getSampleData(locale);
  return {
    person: sample.person,
    summary: sample.yearSummary,
    keyTransits: [...sample.yearBars].sort((a, b) => b.intensity - a.intensity),
    calendar: {
      year,
      month: 8,
      transits: sample.transits,
      days: sample.days,
      monthSummary: sample.monthSummary,
      weekSummary: sample.weekSummary,
      weekStart: sample.weekStart,
      yearBars: sample.yearBars,
      eclipses: sample.eclipses,
    } satisfies CalendarData,
  };
}

export function getCities(locale: Locale) {
  return getSampleData(locale).cities;
}

/** Ids known ahead of time, so the prototype routes can be prerendered. */
export const KNOWN_PEOPLE = [{ id: SAMPLE_PERSON_ID }];
export const KNOWN_YEARS = [{ year: String(SAMPLE_YEAR) }];

function sunSignOf(chart: NatalChartView) {
  const sun = chart.points.find((p) => p.id === "sun");
  return signOf(sun?.longitude ?? 0);
}
