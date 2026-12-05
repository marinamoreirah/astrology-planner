import { DateTime } from "luxon";
import { addDays, isoOf, weekStartOf } from "@/lib/format";

/*
 * The plan's calendar. Events are instants; a plan shows them on the civil dates of the person's time zone, and
 * its year runs from 1 January to 31 December there, not in UTC. Every builder reads dates through this module,
 * so the plan, the calendar and the facts sent to the LLM agree on the day of each event.
 */

/** The civil date (yyyy-mm-dd) of an instant in a time zone: the day a calendar in the person's life shows. */
export const civilDate = (d: Date, tz: string) => DateTime.fromJSDate(d).setZone(tz).toISODate()!;

/** The instants that bound `year` in a time zone (start included, end excluded), and whether one falls inside. */
export function planYear(year: number, tz: string) {
  const first = DateTime.fromObject({ year }, { zone: tz });
  const start = first.toJSDate();
  const end = first.plus({ years: 1 }).toJSDate();
  return { start, end, has: (d: Date) => d >= start && d < end };
}

/** The first and last day of a month (yyyy-mm-dd, both included). */
export const monthSpan = (year: number, month: number) => ({
  from: isoOf(year, month, 1),
  until: isoOf(year, month, DateTime.utc(year, month).daysInMonth!),
});

/** The week that starts on `start`, a Sunday like the calendar's (yyyy-mm-dd, both ends included). */
export const weekSpan = (start: string) => ({ from: start, until: addDays(start, 6) });

/** Dates from `from` to the end of `year`, `step` days apart (yyyy-mm-dd). */
function datesFrom(year: number, from: string, step: number) {
  const dates: string[] = [];
  for (let date = from; date <= isoOf(year, 12, 31); date = addDays(date, step)) dates.push(date);
  return dates;
}

/** Every day of a year. */
export const daysOf = (year: number) => datesFrom(year, isoOf(year, 1, 1), 1);

/** The Sunday of every week that has days in a year, the first one maybe still in the year before. */
export const weeksOf = (year: number) => datesFrom(year, weekStartOf(isoOf(year, 1, 1)), 7);
