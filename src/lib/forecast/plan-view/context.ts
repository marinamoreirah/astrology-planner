import type { Dictionary } from "@/i18n/dictionaries";
import type { DaySummaryText, PeriodSummaryText, PeriodThemeText, TransitReadingText } from "@/lib/brain/schemas";
import { civilDate } from "../dates";
import type { YearForecast } from "../year";

/** Readings already written for this plan, looked up by the page on the server. */
export type StoredReadings = {
  transit: (id: string) => TransitReadingText | null;
  year: () => PeriodSummaryText | null;
  month: (month: number) => PeriodSummaryText | null;
  /** The short theme of one part of the year (0 before the birthday, 1 after). */
  period: (index: number) => PeriodThemeText | null;
  /** A week, by the ISO date of its Sunday. */
  week: (start: string) => PeriodSummaryText | null;
  day: (date: string) => DaySummaryText | null;
};

export const NO_READINGS: StoredReadings = { transit: () => null, year: () => null, month: () => null, period: () => null, week: () => null, day: () => null };

/** What every part of the view reads: the year's facts, the reader's language, the readings written so far and the person's calendar. */
export type ViewContext = {
  f: YearForecast;
  t: Dictionary;
  stored: StoredReadings;
  /** The civil date (yyyy-mm-dd) of an instant in the person's time zone. */
  civil: (d: Date) => string;
  /** Whether a civil date falls in the plan's year. */
  inYear: (iso: string) => boolean;
};

export const viewContext = (f: YearForecast, tz: string, t: Dictionary, stored: StoredReadings): ViewContext => ({
  f,
  t,
  stored,
  civil: (d) => civilDate(d, tz),
  inYear: (iso) => iso.startsWith(`${f.year}-`),
});
