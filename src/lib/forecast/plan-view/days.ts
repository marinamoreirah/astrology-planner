import { ASPECTS } from "@/lib/astro/symbols";
import { houseIn } from "@/lib/astro/houses";
import type { CalendarData, DayEntry, TransitReading } from "@/lib/astro/types";
import { involvesLord } from "../year";
import type { ViewContext } from "./context";

/** Transits this strong mark their exact days. */
const TRANSIT_HIGHLIGHT = 4;
/** A Moon on a natal point marks its day from this intensity; an eclipse always does. */
const LUNATION_HIGHLIGHT = 3;
const PHASE = { new: 0, firstQuarter: 0.25, full: 0.5, lastQuarter: 0.75 } as const;

/** The calendar's days that hold something, by civil date. */
export type Days = Map<string, DayEntry>;

/** The entry of a day, created empty the first time it is asked for. */
export const dayAt = (days: Days, date: string) => days.get(date) ?? days.set(date, { date, transitIds: [] }).get(date)!;

/** Every event of the year on its civil date: exact transits, Moons, fast contacts, then stations and ingresses as notes. */
export function calendarDays(ctx: ViewContext, transits: TransitReading[]): Days {
  const { f, t, civil } = ctx;
  const days: Days = new Map();
  for (const r of transits) {
    for (const date of r.exact.filter(ctx.inYear)) {
      const day = dayAt(days, date);
      day.transitIds.push(r.id);
      if (r.intensity >= TRANSIT_HIGHLIGHT) day.highlight = true;
    }
  }
  for (const l of f.lunations) {
    const day = dayAt(days, civil(l.date));
    day.lunation = {
      date: day.date,
      kind: l.kind,
      phase: PHASE[l.kind],
      longitude: l.longitude,
      eclipse: l.eclipse,
      natalHouse: houseIn(l.longitude, f.chart.cusps),
      touches: l.touches && t.plan.touches(l.touches),
    };
    if (l.eclipse || (l.intensity ?? 0) >= LUNATION_HIGHLIGHT) day.highlight = true;
  }
  for (const c of f.contacts) {
    const day = dayAt(days, civil(c.date));
    const contact = { label: t.plan.transitTitle(c.transiting, c.aspect, c.natal), nature: ASPECTS[c.aspect].nature, lord: involvesLord(f, c) };
    day.contacts = [...(day.contacts ?? []), contact];
  }
  const note = (d: Date, text: string) => {
    const day = dayAt(days, civil(d));
    day.note = day.note ? `${day.note}. ${text}` : text;
  };
  for (const s of f.stations) note(s.date, t.plan.station(s.body, s.kind));
  for (const i of f.ingresses) note(i.date, t.plan.ingress(i.body, i.sign, i.retrograde));
  return days;
}

/** The year's eclipses, for its timeline. */
export const yearEclipses = ({ f, t, civil }: ViewContext): CalendarData["eclipses"] =>
  f.lunations.flatMap((l) => {
    if (!l.eclipse) return [];
    const [type, kind] = l.eclipse.split("-") as ["solar" | "lunar", string];
    return [{ date: civil(l.date), label: t.plan.eclipseLabel(type, kind), kind: type }];
  });
