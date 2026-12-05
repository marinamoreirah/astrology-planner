import type { YearForecast } from "@/lib/forecast/year";
import type { StoredReadings } from "@/lib/forecast/plan-view";
import { addDays, isoOf, weekStartOf } from "@/lib/format";
import { KEY_TRANSITS } from "@/lib/plans";

/*
 * The readings a plan still lacks, as jobs the readings route takes. Pure: the plan page and the tests build the
 * same lists from a forecast and what is stored.
 */

export type ReadingJob =
  | { kind: "year" }
  | { kind: "period"; index: number }
  | { kind: "transit"; ref: string }
  | { kind: "month"; month: number }
  | { kind: "week"; start: string }
  | { kind: "day"; date: string };

/** The batches a person can write at once: the base always, the weeks and the days when they ask for them. */
export type MissingJobs = { base: ReadingJob[]; weeks: ReadingJob[]; days: ReadingJob[] };

export function missingJobs(forecast: Pick<YearForecast, "year" | "periods" | "transits">, stored: StoredReadings): MissingJobs {
  const { year } = forecast;
  // The year and the theme of each of its parts, its key transits and the twelve months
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
  return { base, weeks, days };
}
