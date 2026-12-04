import { DateTime } from "luxon";
import type { Dictionary } from "@/i18n/dictionaries";
import { ASPECTS, SIGN_ORDER, signOf, type PlanetId, type SignId } from "@/lib/astro/symbols";
import { houseOf } from "@/lib/astro/houses";
import { arc } from "@/lib/astro/search";
import { involvesLord, periodAt, type ScoredTransit, type YearForecast } from "@/lib/forecast/year";

/*
 * The facts sent to the LLM. Privacy rule (AGENTS.md): only what the interpretation needs. No name, birth
 * date, birth time or place ever leaves the machine; the chart appears only as the signs and houses of the
 * points a transit touches, and dates are the civil dates of the events themselves.
 * Planets, signs and aspects are named in the reading's language, so the model never copies an English term
 * into a Portuguese text.
 */

export type TransitFacts = {
  transiting: string;
  aspect: string;
  natalPoint: { name: string; sign: string; house?: number };
  transitingSign: string;
  nature: string;
  intensity: number;
  /**
   * When the transit comes within orb and leaves it: limits of its influence, not events. Left out of month,
   * week and day facts, where a model reads a limit falling inside the span as something that happens.
   */
  inOrbFrom?: string;
  inOrbUntil?: string;
  exactPasses: string[];
  cycleOpenedOn?: string;
  eclipsesOnTheAxis: string[];
  moonsOnTheDegree: string[];
};

export type YearFacts = {
  year: number;
  /** The year split at the birthday, each part with its profection and the solar return in force. */
  periods: PeriodBackground[];
  progressions: { progressed: string; aspect: string; natal: string }[];
  keyTransits: TransitFacts[];
  eclipses: { date: string; kind: string; touches?: string }[];
};

export type PeriodBackground = {
  from: string;
  until?: string;
  profection: { house: number; sign: string; lordOfTheYear: string };
  solarReturn?: { date: string; risingSign: string; planetsOnTheAngles: string[] };
};

/** One part of the year, for a short theme of its own. */
export type PeriodFacts = PeriodBackground & { year: number; transitsExactInPeriod: TransitFacts[] };

/** Transits listed for a period's theme: its strongest, which the theme should reflect. */
const PERIOD_TRANSITS = 6;

/** What happens in a span of days: the base of the month, week and day summaries. */
export type SpanFacts = {
  /** First and last day of the span (yyyy-mm-dd, both included). */
  from: string;
  until: string;
  yearTheme?: { profectionHouse: number; lordOfTheYear: string };
  /** Transits active during the span, strongest first; `exactInSpan` marks the ones that perfect in it. */
  transits: (TransitFacts & { exactInSpan: boolean })[];
  moons: { date: string; phase: string; sign: string; natalHouse?: number; eclipse?: string; touches?: string }[];
  /** Stations and sign changes, with the natal house they fall in and the natal point a station sits on. */
  sky: { date: string; event: string; natalHouse?: number; onNatalPoint?: string }[];
  /** The fast planets' exact aspects to personal points: the rhythm of each day. */
  contacts: { date: string; contact: string; involvesLordOfTheYear: boolean }[];
  /** Where the Moon is each day: its sign and the natal house it crosses. */
  moonByDay: { date: string; sign: string; natalHouse?: number }[];
};
export type MonthFacts = SpanFacts & { month: string };
export type WeekFacts = SpanFacts;
export type DayFacts = SpanFacts & { date: string };

/**
 * How much detail each span carries: enough transits for the summary to choose from, few enough to stay
 * focused. Fast contacts and the daily Moon set the rhythm of weeks and days; a month would carry about a
 * hundred of them, so it leaves them out.
 */
const SPAN_DETAIL = {
  month: { transits: 8, daily: false },
  week: { transits: 6, daily: true },
  day: { transits: 4, daily: true },
};

export function factsBuilder(f: YearForecast, tz: string, t: Dictionary) {
  const civil = (d: Date) => DateTime.fromJSDate(d).setZone(tz).toISODate()!;
  const planet = (id: PlanetId) => t.planets[id];
  const houseAt = (longitude: number) => (f.chart.cusps.length ? houseOf(longitude, f.chart.cusps) : undefined);
  /** The natal point within one degree of a longitude, as a station sitting on it. */
  const pointNear = (longitude: number) => {
    const p = f.chart.points.find((x) => Math.abs(arc(x.longitude, longitude)) <= 1);
    return p && planet(p.id);
  };
  const sign = (id: SignId) => t.signs[id];
  const point = (id: PlanetId) => f.chart.points.find((p) => p.id === id);

  /** `orb: false` leaves out the orb limits, for the spans (see TransitFacts). */
  const transit = ({ cycle, intensity, links }: ScoredTransit, { orb = true } = {}): TransitFacts => {
    const natal = point(cycle.natal);
    const opening = links.find((l) => l.kind === "opening");
    return {
      transiting: planet(cycle.transiting),
      aspect: t.aspects[cycle.aspect],
      natalPoint: { name: planet(cycle.natal), sign: natal ? sign(signOf(natal.longitude)) : "?", house: natal?.house },
      transitingSign: sign(signOf(cycle.target)),
      nature: ASPECTS[cycle.aspect].nature,
      intensity,
      ...(orb && { inOrbFrom: civil(cycle.start), inOrbUntil: civil(cycle.end) }),
      exactPasses: cycle.exact.map(civil),
      cycleOpenedOn: opening && civil(opening.date),
      eclipsesOnTheAxis: links.filter((l) => l.kind === "eclipse").map((l) => civil(l.date)),
      moonsOnTheDegree: links.filter((l) => l.kind === "lunation").map((l) => civil(l.date)),
    };
  };

  const background = (p: YearForecast["periods"][number]): PeriodBackground => ({
    from: civil(p.from),
    until: p.until && civil(p.until),
    profection: { house: p.profection.house, sign: sign(p.profection.sign), lordOfTheYear: planet(p.profection.lord) },
    solarReturn: p.solarReturn
      ? { date: civil(p.solarReturn.date), risingSign: sign(signOf(p.solarReturn.ascendant)), planetsOnTheAngles: p.solarReturn.angular.map(planet) }
      : undefined,
  });

  const period = (index: number): PeriodFacts | null => {
    const p = f.periods[index];
    if (!p) return null;
    const inPeriod = (d: Date) => d >= p.from && (!p.until || d < p.until) && d.getUTCFullYear() === f.year;
    return {
      year: f.year,
      ...background(p),
      transitsExactInPeriod: f.transits.filter((s) => s.cycle.exact.some(inPeriod)).slice(0, PERIOD_TRANSITS).map((s) => transit(s)),
    };
  };

  const year = (keyTransits: ScoredTransit[]): YearFacts => ({
    year: f.year,
    periods: f.periods.map(background),
    progressions: f.progressed.map((p) => ({ progressed: planet(p.progressed), aspect: t.aspects[p.aspect], natal: planet(p.natal) })),
    keyTransits: keyTransits.map((s) => transit(s)),
    eclipses: f.lunations
      .filter((l) => l.eclipse)
      .map((l) => ({ date: civil(l.date), kind: l.eclipse!, touches: l.touches && planet(l.touches) })),
  });

  /** Everything happening between two civil dates (yyyy-mm-dd, both included). */
  const span = (from: string, until: string, detail: { transits: number; daily: boolean }): SpanFacts => {
    const inSpan = (d: Date) => {
      const day = civil(d);
      return day >= from && day <= until;
    };
    // The part of the year running in the middle of the span
    const start = DateTime.fromISO(from, { zone: tz });
    const length = DateTime.fromISO(until, { zone: tz }).diff(start, "days").days;
    const mid = start.plus({ days: Math.floor(length / 2) }).toJSDate();
    const theme = periodAt(f, mid);
    return {
      from,
      until,
      yearTheme: theme && { profectionHouse: theme.profection.house, lordOfTheYear: planet(theme.profection.lord) },
      transits: f.transits
        .filter((s) => civil(s.cycle.start) <= until && civil(s.cycle.end) >= from)
        .slice(0, detail.transits)
        .map((s) => ({ ...transit(s, { orb: false }), exactInSpan: s.cycle.exact.some(inSpan) })),
      moons: f.lunations
        .filter((l) => inSpan(l.date))
        .map((l) => ({
          date: civil(l.date),
          phase: t.lunations[l.kind],
          sign: sign(signOf(l.longitude)),
          natalHouse: houseAt(l.longitude),
          eclipse: l.eclipse,
          touches: l.touches && planet(l.touches),
        })),
      sky: [
        ...f.stations
          .filter((x) => inSpan(x.date))
          .map((x) => ({
            date: civil(x.date),
            event: t.plan.station(x.body, x.kind),
            natalHouse: houseAt(x.longitude),
            onNatalPoint: pointNear(x.longitude),
          })),
        ...f.ingresses
          .filter((x) => inSpan(x.date))
          .map((x) => ({
            date: civil(x.date),
            event: t.plan.ingress(x.body, x.sign, x.retrograde),
            // The house the planet now crosses: where the new sign begins, or where it ends for a planet moving back into it
            natalHouse: houseAt(SIGN_ORDER.indexOf(x.sign) * 30 + (x.retrograde ? 29.5 : 0.5)),
          })),
      ].sort((a, b) => a.date.localeCompare(b.date)),
      contacts: f.contacts
        .filter((c) => detail.daily && inSpan(c.date))
        .map((c) => ({
          date: civil(c.date),
          contact: t.plan.transitTitle(c.transiting, c.aspect, c.natal),
          involvesLordOfTheYear: involvesLord(f, c),
        })),
      moonByDay: f.moonDays
        .filter((m) => detail.daily && m.date >= from && m.date <= until)
        .map((m) => ({ date: m.date, sign: sign(signOf(m.longitude)), natalHouse: houseAt(m.longitude) })),
    };
  };

  const month = (m: number): MonthFacts => {
    const prefix = `${f.year}-${String(m).padStart(2, "0")}`;
    const last = DateTime.fromISO(`${prefix}-01`).endOf("month").toISODate()!;
    return { month: prefix, ...span(`${prefix}-01`, last, SPAN_DETAIL.month) };
  };

  /** The week starting on `from` (a Sunday, like the calendar). */
  const week = (from: string): WeekFacts => span(from, DateTime.fromISO(from).plus({ days: 6 }).toISODate()!, SPAN_DETAIL.week);

  const day = (date: string): DayFacts => ({ date, ...span(date, date, SPAN_DETAIL.day) });

  return { transit, year, month, week, day, period };
}
