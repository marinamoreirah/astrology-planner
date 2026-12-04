import { DateTime } from "luxon";
import type { Dictionary } from "@/i18n/dictionaries";
import { ASPECTS, signOf, type PlanetId, type SignId } from "@/lib/astro/symbols";
import type { ScoredTransit, YearForecast } from "@/lib/forecast/year";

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
  activeFrom: string;
  activeUntil: string;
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
  moons: { date: string; phase: string; eclipse?: string; touches?: string }[];
  sky: string[];
};
export type MonthFacts = SpanFacts & { month: string };
export type WeekFacts = SpanFacts;
export type DayFacts = SpanFacts & { date: string };

/** Transits listed for a span: enough for the summary to choose from, few enough to stay focused. */
const SPAN_TRANSITS = { month: 8, week: 6, day: 4 };

export function factsBuilder(f: YearForecast, tz: string, t: Dictionary) {
  const civil = (d: Date) => DateTime.fromJSDate(d).setZone(tz).toISODate()!;
  const planet = (id: PlanetId) => t.planets[id];
  const sign = (id: SignId) => t.signs[id];
  const point = (id: PlanetId) => f.chart.points.find((p) => p.id === id);

  const transit = ({ cycle, intensity, links }: ScoredTransit): TransitFacts => {
    const natal = point(cycle.natal);
    const opening = links.find((l) => l.kind === "opening");
    return {
      transiting: planet(cycle.transiting),
      aspect: t.aspects[cycle.aspect],
      natalPoint: { name: planet(cycle.natal), sign: natal ? sign(signOf(natal.longitude)) : "?", house: natal?.house },
      transitingSign: sign(signOf(cycle.target)),
      nature: ASPECTS[cycle.aspect].nature,
      intensity,
      activeFrom: civil(cycle.start),
      activeUntil: civil(cycle.end),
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
      transitsExactInPeriod: f.transits.filter((s) => s.cycle.exact.some(inPeriod)).slice(0, PERIOD_TRANSITS).map(transit),
    };
  };

  const year = (keyTransits: ScoredTransit[]): YearFacts => ({
    year: f.year,
    periods: f.periods.map(background),
    progressions: f.progressed.map((p) => ({ progressed: planet(p.progressed), aspect: t.aspects[p.aspect], natal: planet(p.natal) })),
    keyTransits: keyTransits.map(transit),
    eclipses: f.lunations
      .filter((l) => l.eclipse)
      .map((l) => ({ date: civil(l.date), kind: l.eclipse!, touches: l.touches && planet(l.touches) })),
  });

  /** Everything happening between two civil dates (yyyy-mm-dd, both included). */
  const span = (from: string, until: string, limit: number): SpanFacts => {
    const inSpan = (d: Date) => {
      const day = civil(d);
      return day >= from && day <= until;
    };
    // The part of the year running in the middle of the span
    const start = DateTime.fromISO(from, { zone: tz });
    const length = DateTime.fromISO(until, { zone: tz }).diff(start, "days").days;
    const mid = start.plus({ days: Math.floor(length / 2) }).toJSDate();
    const theme = f.periods.findLast((p) => p.from <= mid) ?? f.periods[0];
    return {
      from,
      until,
      yearTheme: theme && { profectionHouse: theme.profection.house, lordOfTheYear: planet(theme.profection.lord) },
      transits: f.transits
        .filter((s) => civil(s.cycle.start) <= until && civil(s.cycle.end) >= from)
        .slice(0, limit)
        .map((s) => ({ ...transit(s), exactInSpan: s.cycle.exact.some(inSpan) })),
      moons: f.lunations
        .filter((l) => inSpan(l.date))
        .map((l) => ({ date: civil(l.date), phase: t.lunations[l.kind], eclipse: l.eclipse, touches: l.touches && planet(l.touches) })),
      sky: [
        ...f.stations.filter((x) => inSpan(x.date)).map((x) => `${civil(x.date)}: ${t.plan.station(x.body, x.kind)}`),
        ...f.ingresses.filter((x) => inSpan(x.date)).map((x) => `${civil(x.date)}: ${t.plan.ingress(x.body, x.sign, x.retrograde)}`),
      ].sort(),
    };
  };

  const month = (m: number): MonthFacts => {
    const prefix = `${f.year}-${String(m).padStart(2, "0")}`;
    const last = DateTime.fromISO(`${prefix}-01`).endOf("month").toISODate()!;
    return { month: prefix, ...span(`${prefix}-01`, last, SPAN_TRANSITS.month) };
  };

  /** The week starting on `from` (a Sunday, like the calendar). */
  const week = (from: string): WeekFacts => span(from, DateTime.fromISO(from).plus({ days: 6 }).toISODate()!, SPAN_TRANSITS.week);

  const day = (date: string): DayFacts => ({ date, ...span(date, date, SPAN_TRANSITS.day) });

  return { transit, year, month, week, day, period };
}
