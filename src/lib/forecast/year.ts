import type { Person } from "@/lib/people/types";
import { natalChart } from "@/lib/astro/natal";
import { birthInstant } from "@/lib/astro/time";
import { lunations, type LunationEvent } from "@/lib/astro/lunations";
import { ingresses, stations, type Ingress, type Station } from "@/lib/astro/sky";
import { transits, type TransitCycle } from "@/lib/astro/transits";
import { contacts, moonByDay, type Contact } from "@/lib/astro/contacts";
import { progressedAspects, profectionsIn, solarReturn, type ProgressedAspect, type Profection, type SolarReturn } from "@/lib/astro/techniques";
import { SIGN_RULER, signOf, type PlanetId } from "@/lib/astro/symbols";
import type { NatalChartView } from "@/lib/astro/types";
import { linkCycles, type CycleLink } from "./cycles";
import { planYear } from "./dates";
import { intensity, scoreLunation, scoreTransit, type ScoreContext } from "./scoring";

/*
 * Everything the year holds for one person, as facts: scored transit cycles with their links, the Moons
 * and eclipses, the sky's stations and ingresses, and the background techniques. No text: the plan page
 * turns these facts into words, and the LLM layer writes the readings. The year is the person's own: from
 * 1 January to 31 December in their time zone.
 */

/** Cycles are searched two years either side at first, widening by as much while one still runs past the window. */
const MARGIN_YEARS = 2;
/** Neptune and Pluto can stay within orb for years; past this margin the window stops widening. */
const MAX_MARGIN_YEARS = 8;
const DAY = 86_400_000;

export type YearPeriod = { from: Date; until?: Date; profection: Profection; solarReturn: SolarReturn | null };

export type ScoredTransit = { cycle: TransitCycle; score: number; intensity: number; links: CycleLink[] };
export type YearLunation = LunationEvent & { touches?: PlanetId; intensity?: number };

export type YearForecast = {
  year: number;
  chart: NatalChartView;
  /**
   * The year split at the birthday. Each period has its own profection and the solar return in force, since
   * both techniques run from one birthday to the next. Empty without a birth time: profections start from the
   * Ascendant, and an error of hours moves the return chart's angles completely.
   */
  periods: YearPeriod[];
  progressed: ProgressedAspect[];
  /** Transits within orb during the year that perfect at some point (maybe before or after it), strongest first. */
  transits: ScoredTransit[];
  lunations: YearLunation[];
  stations: Station[];
  ingresses: Ingress[];
  /** Fast planets perfecting aspects to personal points (and the lords of the year): the rhythm of each day. */
  contacts: Contact[];
  /** The Moon at local noon of each day of the year, by civil date. */
  moonDays: { date: string; longitude: number }[];
};

/** The part of the year in force on `date`: the one whose birthday last passed (the first, for earlier dates). */
export const periodAt = (f: Pick<YearForecast, "periods">, date: Date): YearPeriod | undefined =>
  f.periods.findLast((p) => p.from <= date) ?? f.periods[0];

/** Whether a fast contact involves the lord of the year in force on its date, as the planet moving or the point touched. */
export const involvesLord = (f: Pick<YearForecast, "periods">, c: Contact) => {
  const lord = periodAt(f, c.date)?.profection.lord;
  return c.transiting === lord || c.natal === lord;
};

/**
 * The year split at the birthday (see YearForecast.periods), from `start` to `end`; `asc` is the natal Ascendant.
 * A birthday in the first or last day of the year would leave a part of a few hours, so that day joins its neighbour.
 */
function yearPeriods(person: Person, chart: NatalChartView, birth: Date, asc: number | undefined, { start, end }: { start: Date; end: Date }): YearPeriod[] {
  if (person.timePrecision === "unknown" || asc === undefined) return [];
  const sun = chart.points.find((p) => p.id === "sun")!.longitude;
  return profectionsIn(birth, asc, new Date(start.getTime() + DAY), new Date(end.getTime() - DAY)).map((p) => ({
    from: p.from,
    until: p.until,
    profection: p,
    // The return in force is the one cast on the birthday that opens the period
    solarReturn: solarReturn(sun, p.from, person.city.lat, person.city.lon, person.houseSystem),
  }));
}

/**
 * The transit cycles within orb during the year that perfect at some point, and the window searched. A cycle cut
 * by the window would lose its first days and passes, and its id (which holds its first day) would change from one
 * plan year to the next, so the window widens until every cycle fits inside it.
 */
function yearCycles(natal: NatalChartView["points"], year: number, plan: { start: Date; end: Date }) {
  for (let margin = MARGIN_YEARS; ; margin += MARGIN_YEARS) {
    const from = new Date(Date.UTC(year - margin, 0, 1));
    const to = new Date(Date.UTC(year + margin + 1, 0, 1));
    // A transit belongs to the year while it is within orb, including one building toward an exact pass the next year
    const cycles = transits(natal, from, to).filter((c) => c.exact.length > 0 && c.start < plan.end && c.end >= plan.start);
    if (margin >= MAX_MARGIN_YEARS || cycles.every((c) => c.start > from && c.end < to)) return { cycles, from, to };
  }
}

export function yearForecast(person: Person, year: number): YearForecast {
  const chart = natalChart(person);
  const birth = birthInstant(person.birthDate, person.birthTime, person.timePrecision, person.city.tz);
  const asc = chart.points.find((p) => p.id === "asc")?.longitude;
  const plan = planYear(year, person.city.tz);
  const periods = yearPeriods(person, chart, birth, asc, plan);
  const progressed = progressedAspects(birth, chart.points, new Date(Date.UTC(year, 6, 1)));

  const { cycles, from, to } = yearCycles(chart.points, year, plan);
  // Searches confined to the year run a day past it on each side, so no event at its very edge falls between two steps
  const nearFrom = new Date(plan.start.getTime() - DAY);
  const nearTo = new Date(plan.end.getTime() + DAY);
  const allStations = stations(from, to);
  const allLunations = lunations(from, to);

  // Points the birth time leaves uncertain. Scoring halves them; fast contacts skip them, since a degree of
  // doubt moves a contact by hours (the Moon) or days (the Sun, Mercury and Venus)
  const uncertain: PlanetId[] = person.timePrecision === "unknown" ? ["moon"] : person.timePrecision === "approximate" ? ["asc", "mc"] : [];
  const ctx: ScoreContext = {
    natal: chart.points,
    ascRuler: asc !== undefined ? SIGN_RULER[signOf(asc)] : undefined,
    periods: periods.map((p) => ({ from: p.from, until: p.until, lord: p.profection.lord, angular: p.solarReturn?.angular ?? [] })),
    emphasized: [...new Set(progressed.map((p) => p.natal))],
    uncertain,
    stations: allStations,
  };

  const links = linkCycles(cycles, allLunations, chart.points, birth);
  const scored = cycles.map((cycle) => ({ cycle, score: scoreTransit(cycle, ctx), links: links.get(cycle.id) ?? [] }));

  const yearLunations = allLunations.filter((l) => plan.has(l.date)).map((l) => ({ l, hit: scoreLunation(l, ctx) }));
  const max = Math.max(...scored.map((s) => s.score), ...yearLunations.map((y) => y.hit?.score ?? 0));

  return {
    year,
    chart,
    periods,
    progressed,
    transits: scored.map((s) => ({ ...s, intensity: intensity(s.score, max) })).sort((a, b) => b.score - a.score),
    lunations: yearLunations.map(({ l, hit }) => (hit ? { ...l, touches: hit.natal, intensity: intensity(hit.score, max) } : l)),
    stations: allStations.filter((s) => plan.has(s.date)),
    ingresses: ingresses(nearFrom, nearTo).filter((i) => plan.has(i.date)),
    contacts: contacts(
      chart.points.filter((p) => !uncertain.includes(p.id)),
      nearFrom,
      nearTo,
      periods.map((p) => p.profection.lord),
    ).filter((c) => plan.has(c.date)),
    moonDays: moonByDay(year, person.city.tz),
  };
}
