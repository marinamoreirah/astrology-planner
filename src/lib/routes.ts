import type { Locale } from "@/i18n/config";
import { addDays, isoOf, parseISO } from "@/lib/format";

/*
 * The URLs of a person's screens, and the calendar's place in its query string. A person has three areas:
 * the chart, a planned year and that year's calendar. The calendar keeps its zoom and day in the URL, so the
 * browser's back button works and a day can be shared as a link.
 */

export const personHref = (locale: Locale, id: string) => `/${locale}/people/${id}`;
export const yearHref = (locale: Locale, id: string, year: number) => `${personHref(locale, id)}/${year}`;
export const calendarHref = (locale: Locale, id: string, year: number) => `${yearHref(locale, id, year)}/calendar`;

export const CALENDAR_VIEWS = ["year", "month", "week", "day"] as const;
export type CalendarView = (typeof CALENDAR_VIEWS)[number];

/** A calendar page at one zoom and day. `base` is the calendar's path. */
export const calendarAt = (base: string, view: CalendarView, day: string) => `${base}?view=${view}&day=${day}`;

/** The zoom and day a calendar URL asks for. Anything missing or outside the year falls back to `fallback` in the month view. */
export function readCalendarParams(params: URLSearchParams, year: number, fallback: string): { view: CalendarView; day: string } {
  const view = params.get("view");
  const day = params.get("day");
  // A real date of the year: Date rolls "2027-02-31" over to March, so a round trip rules it out
  const valid = !!day && /^\d{4}-\d{2}-\d{2}$/.test(day) && addDays(day, 0) === day && parseISO(day).y === year;
  return {
    view: CALENDAR_VIEWS.includes(view as CalendarView) ? (view as CalendarView) : "month",
    day: valid ? day : fallback,
  };
}

/** The day the calendar's arrows lead to: one year, month, week or day before or after. Months keep the day, clamped to the month's length. */
export function stepDay(view: CalendarView, day: string, dir: 1 | -1) {
  if (view === "day") return addDays(day, dir);
  if (view === "week") return addDays(day, 7 * dir);
  const { y, m, d } = parseISO(day);
  const months = y * 12 + (m - 1) + (view === "year" ? 12 : 1) * dir;
  const ny = Math.floor(months / 12);
  const nm = (months % 12) + 1;
  return isoOf(ny, nm, Math.min(d, new Date(Date.UTC(ny, nm, 0)).getUTCDate()));
}

/**
 * The day of the planned year the calendar opens for a transit: its first exact day in the year, or else the day
 * it begins, kept inside the year (a transit exact the year after still starts within it, or ran from before it).
 */
export function transitDay(transit: { start: string; exact: string[] }, year: number) {
  const first = isoOf(year, 1, 1);
  const last = isoOf(year, 12, 31);
  return transit.exact.find((d) => parseISO(d).y === year) ?? (transit.start < first ? first : transit.start > last ? last : transit.start);
}
