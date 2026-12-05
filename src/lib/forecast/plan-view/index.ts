import { DateTime } from "luxon";
import type { Dictionary } from "@/i18n/dictionaries";
import type { CalendarData } from "@/lib/astro/types";
import { KEY_TRANSITS } from "@/lib/plans";
import type { YearForecast } from "../year";
import { NO_READINGS, viewContext, type StoredReadings } from "./context";
import { calendarDays, yearEclipses } from "./days";
import { yearPeriods, yearSummary } from "./periods";
import { writtenSummaries } from "./summaries";
import { transitReading, transitsByMonth } from "./transits";

/*
 * Turns a year's facts into what the plan page shows, in the reader's language: the transit cards, the year's
 * periods and summary, and the calendar's days and summaries. Each text is the written reading once it exists,
 * and until then is built from the facts: titles name the transit, and the year's summary states the profection
 * and the progressions.
 */

export type { StoredReadings } from "./context";
export { transitsByMonth } from "./transits";

export function planView(f: YearForecast, tz: string, t: Dictionary, stored: StoredReadings = NO_READINGS) {
  const ctx = viewContext(f, tz, t, stored);
  const transits = f.transits.map((s) => transitReading(ctx, s));
  const keyTransits = transits.slice(0, KEY_TRANSITS);
  const periods = yearPeriods(ctx);
  const eclipses = yearEclipses(ctx);
  const days = calendarDays(ctx, transits);
  // Fills `days` with the written advice and day summaries, so it runs before the calendar lists them
  const { monthSummaries, weekSummaries } = writtenSummaries(ctx, days, transits, eclipses);
  const today = DateTime.now().setZone(tz);

  const calendar: CalendarData = {
    year: f.year,
    month: today.year === f.year ? today.month : 1,
    transits,
    days: [...days.values()],
    // The key transits of the year, laid out in the order they begin
    yearBars: keyTransits.toSorted((a, b) => a.start.localeCompare(b.start)),
    monthSummaries,
    weekSummaries,
    monthTransits: transitsByMonth(f.year, keyTransits),
    eclipses,
  };
  return { summary: yearSummary(ctx, keyTransits, periods), keyTransits, calendar, periods, today: today.toISODate()! };
}
