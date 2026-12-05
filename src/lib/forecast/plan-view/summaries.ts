import type { CalendarData, PeriodSummary, TransitReading } from "@/lib/astro/types";
import type { PeriodSummaryText } from "@/lib/brain/schemas";
import { fmtRange } from "@/lib/format";
import { daysOf, monthSpan, weekSpan, weeksOf } from "../dates";
import type { ViewContext } from "./context";
import { dayAt, type Days } from "./days";

/** Key dates a month or week summary lists. */
const SPAN_KEY_DATES = 4;
/** Above any intensity (1–5): an eclipse is always a key date of its month and week. */
const ECLIPSE_WEIGHT = 6;

type Span = { from: string; until: string };
type KeyDate = PeriodSummary["keyDates"][number];
type Candidate = KeyDate & { weight: number };

/**
 * The written summaries of the months and weeks, keyed as the calendar reads them, and the days' own summaries.
 * Each summary's dated advice goes on its days, so `days` gains entries.
 */
export function writtenSummaries(ctx: ViewContext, days: Days, transits: TransitReading[], eclipses: CalendarData["eclipses"]) {
  const { f, t, stored } = ctx;
  const candidates = keyDateCandidates(ctx, transits, eclipses);
  const summary = (reading: PeriodSummaryText, title: string, span: Span): PeriodSummary => {
    placeAdvice(ctx, days, reading, span);
    return { title, theme: reading.theme, body: reading.body, keyDates: keyDatesIn(candidates, span), focus: reading.focus, avoid: reading.avoid };
  };

  const monthSummaries: Record<number, PeriodSummary> = {};
  for (let m = 1; m <= 12; m++) {
    const reading = stored.month(m);
    if (!reading) continue;
    monthSummaries[m] = summary(reading, `${t.dates.months[m - 1]} ${f.year}`, monthSpan(f.year, m));
  }
  const weekSummaries: Record<string, PeriodSummary> = {};
  for (const start of weeksOf(f.year)) {
    const reading = stored.week(start);
    if (!reading) continue;
    const span = weekSpan(start);
    weekSummaries[start] = summary(reading, fmtRange(t, span.from, span.until), span);
  }
  for (const date of daysOf(f.year)) {
    const text = stored.day(date)?.summary;
    if (text) dayAt(days, date).summary = text;
  }
  return { monthSummaries, weekSummaries };
}

/** Every date a month or week may list, weighted: eclipses, exact transits (strongest first) and Moons on natal points. */
function keyDateCandidates({ f, t, civil }: ViewContext, transits: TransitReading[], eclipses: CalendarData["eclipses"]): Candidate[] {
  return [
    ...eclipses.map((e) => ({ date: e.date, label: e.label, nature: "eclipse" as const, weight: ECLIPSE_WEIGHT })),
    ...transits.flatMap((r) => r.exact.map((date) => ({ date, label: r.title, nature: r.nature, weight: r.intensity }))),
    ...f.lunations.flatMap((l) =>
      l.touches && !l.eclipse
        ? [{ date: civil(l.date), label: `${t.lunations[l.kind]} · ${t.plan.touches(l.touches)}`, nature: "mixed" as const, weight: l.intensity ?? 1 }]
        : [],
    ),
  ];
}

/** A span's strongest dates, listed by date. Equal weights keep the candidates' order. */
const keyDatesIn = (candidates: Candidate[], { from, until }: Span): KeyDate[] =>
  candidates
    .filter((c) => c.date >= from && c.date <= until)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, SPAN_KEY_DATES)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ date, label, nature }) => ({ date, label, nature }));

/** Puts a summary's dated advice on its days: only days inside its span and the year, whatever the model returned. */
function placeAdvice({ inYear }: ViewContext, days: Days, reading: PeriodSummaryText, { from, until }: Span) {
  for (const { date, text } of reading.days ?? []) {
    if (date < from || date > until || !inYear(date)) continue;
    const day = dayAt(days, date);
    day.advice = [...(day.advice ?? []), text];
  }
}
