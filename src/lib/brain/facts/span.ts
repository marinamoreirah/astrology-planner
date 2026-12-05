import { DateTime } from "luxon";
import { arc } from "@/lib/astro/search";
import { SIGN_ORDER } from "@/lib/astro/symbols";
import { monthSpan, weekSpan } from "@/lib/forecast/dates";
import { involvesLord, periodAt } from "@/lib/forecast/year";
import type { FactsContext } from "./context";
import { transitFacts } from "./transit";
import type { DayFacts, MonthFacts, SpanFacts, WeekFacts } from "./types";

type Span = { from: string; until: string };
type Detail = { transits: number; daily: boolean };

/**
 * How much detail each span carries: enough transits for the summary to choose from, few enough to stay
 * focused. Fast contacts and the daily Moon set the rhythm of weeks and days; a month would carry about a
 * hundred of them, so it leaves them out.
 */
const DETAIL: Record<"month" | "week" | "day", Detail> = {
  month: { transits: 8, daily: false },
  week: { transits: 6, daily: true },
  day: { transits: 4, daily: true },
};

export const monthFacts = (ctx: FactsContext, month: number): MonthFacts => {
  const span = monthSpan(ctx.f.year, month);
  return { month: span.from.slice(0, 7), ...spanFacts(ctx, span, DETAIL.month) };
};

/** The week starting on `start` (a Sunday, like the calendar). */
export const weekFacts = (ctx: FactsContext, start: string): WeekFacts => spanFacts(ctx, weekSpan(start), DETAIL.week);

export const dayFacts = (ctx: FactsContext, date: string): DayFacts => ({ date, ...spanFacts(ctx, { from: date, until: date }, DETAIL.day) });

/** Everything happening between two civil dates (both included). */
function spanFacts(ctx: FactsContext, { from, until }: Span, detail: Detail): SpanFacts {
  const { f, t, civil, planet, signAt, houseAt } = ctx;
  const inSpan = (d: Date) => {
    const day = civil(d);
    return day >= from && day <= until;
  };
  const theme = periodAt(f, middle(ctx, { from, until }));
  return {
    from,
    until,
    yearTheme: theme && { profectionHouse: theme.profection.house, lordOfTheYear: planet(theme.profection.lord) },
    transits: f.transits
      .filter((s) => civil(s.cycle.start) <= until && civil(s.cycle.end) >= from)
      .slice(0, detail.transits)
      .map((s) => ({ ...transitFacts(ctx, s, { orb: false }), exactInSpan: s.cycle.exact.some(inSpan) })),
    moons: f.lunations
      .filter((l) => inSpan(l.date))
      .map((l) => ({
        date: civil(l.date),
        phase: t.lunations[l.kind],
        sign: signAt(l.longitude),
        natalHouse: houseAt(l.longitude),
        eclipse: l.eclipse,
        touches: l.touches && planet(l.touches),
      })),
    sky: sky(ctx, inSpan),
    contacts: f.contacts
      .filter((c) => detail.daily && inSpan(c.date))
      .map((c) => ({ date: civil(c.date), contact: t.plan.transitTitle(c.transiting, c.aspect, c.natal), involvesLordOfTheYear: involvesLord(f, c) })),
    moonByDay: f.moonDays
      .filter((m) => detail.daily && m.date >= from && m.date <= until)
      .map((m) => ({ date: m.date, sign: signAt(m.longitude), natalHouse: houseAt(m.longitude) })),
  };
}

/** The instant in the middle of a span: the part of the year running then sets its theme. */
function middle({ tz }: FactsContext, { from, until }: Span) {
  const start = DateTime.fromISO(from, { zone: tz });
  const length = DateTime.fromISO(until, { zone: tz }).diff(start, "days").days;
  return start.plus({ days: Math.floor(length / 2) }).toJSDate();
}

/** The span's stations and sign changes, in order, each with the natal house it falls in. */
function sky({ f, t, civil, planet, houseAt }: FactsContext, inSpan: (d: Date) => boolean): SpanFacts["sky"] {
  /** The natal point within one degree of a longitude, as a station sitting on it. */
  const pointNear = (longitude: number) => {
    const p = f.chart.points.find((x) => Math.abs(arc(x.longitude, longitude)) <= 1);
    return p && planet(p.id);
  };
  return [
    ...f.stations
      .filter((x) => inSpan(x.date))
      .map((x) => ({ date: civil(x.date), event: t.plan.station(x.body, x.kind), natalHouse: houseAt(x.longitude), onNatalPoint: pointNear(x.longitude) })),
    ...f.ingresses
      .filter((x) => inSpan(x.date))
      .map((x) => ({
        date: civil(x.date),
        event: t.plan.ingress(x.body, x.sign, x.retrograde),
        // The house the planet now crosses: where the new sign begins, or where it ends for a planet moving back into it
        natalHouse: houseAt(SIGN_ORDER.indexOf(x.sign) * 30 + (x.retrograde ? 29.5 : 0.5)),
      })),
  ].sort((a, b) => a.date.localeCompare(b.date));
}
