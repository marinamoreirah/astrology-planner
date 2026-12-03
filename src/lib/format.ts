import type { Dictionary } from "@/i18n/dictionaries";

/** ISO dates (yyyy-mm-dd) are civil dates: no time zone is involved. */
export function parseISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}

export function isoOf(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function dayOfYear(iso: string) {
  const { y, m, d } = parseISO(iso);
  return (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000;
}

export function fmtShort(t: Dictionary, iso: string, withYear = false) {
  const { y, m, d } = parseISO(iso);
  return t.dates.short(m, d, withYear ? y : undefined);
}

export function fmtRange(t: Dictionary, a: string, b: string) {
  const A = parseISO(a);
  const B = parseISO(b);
  if (A.y === B.y) return `${fmtShort(t, a)} – ${fmtShort(t, b, true)}`;
  return `${fmtShort(t, a, true)} – ${fmtShort(t, b, true)}`;
}

export function fmtLong(t: Dictionary, iso: string) {
  const { y, m, d, weekday } = parseISO(iso);
  return t.dates.long(weekday, m, d, y);
}

export function fmtDayMonthYear(t: Dictionary, iso: string) {
  const { y, m, d } = parseISO(iso);
  return t.dates.dayMonthYear(m, d, y);
}

/** Adds whole days to an ISO date, crossing month and year boundaries. */
export function addDays(iso: string, days: number) {
  const { y, m, d } = parseISO(iso);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** The Sunday that starts the week containing `iso` (weeks start on Sunday, like the month grid). */
export function weekStartOf(iso: string) {
  return addDays(iso, -parseISO(iso).weekday);
}
