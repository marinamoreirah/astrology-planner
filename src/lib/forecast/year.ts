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
import { intensity, scoreLunation, scoreTransit, type ScoreContext } from "./scoring";

/*
 * Everything the year holds for one person, as facts: scored transit cycles with their links, the Moons
 * and eclipses, the sky's stations and ingresses, and the background techniques. No text: the plan page
 * turns these facts into words, and the LLM layer will write the readings (milestone 3).
 */

/** Cycles are searched two years either side, so every pass and link of a transit active in the year is found. */
const MARGIN_YEARS = 2;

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

const inYear = (d: Date, year: number) => d.getUTCFullYear() === year;

/** The part of the year in force on `date`: the one whose birthday last passed (the first, for earlier dates). */
export const periodAt = (f: Pick<YearForecast, "periods">, date: Date): YearPeriod | undefined =>
  f.periods.findLast((p) => p.from <= date) ?? f.periods[0];

/** Whether a fast contact involves the lord of the year in force on its date, as the planet moving or the point touched. */
export const involvesLord = (f: Pick<YearForecast, "periods">, c: Contact) => {
  const lord = periodAt(f, c.date)?.profection.lord;
  return c.transiting === lord || c.natal === lord;
};

export function yearForecast(person: Person, year: number): YearForecast {
  const chart = natalChart(person);
  const birth = birthInstant(person.birthDate, person.birthTime, person.timePrecision, person.city.tz);
  const known = person.timePrecision !== "unknown";
  const asc = chart.points.find((p) => p.id === "asc")?.longitude;
  const sun = chart.points.find((p) => p.id === "sun")!.longitude;
  const midYear = new Date(Date.UTC(year, 6, 1));

  const periods: YearPeriod[] =
    known && asc !== undefined
      ? profectionsIn(birth, asc, year).map((p) => ({
          from: p.from,
          until: p.until,
          profection: p,
          // The return in force is the one cast on the birthday that opens the period
          solarReturn: solarReturn(sun, p.from.getUTCFullYear(), person.city.lat, person.city.lon, person.houseSystem),
        }))
      : [];
  const progressed = progressedAspects(birth, chart.points, midYear);

  const yearStart = new Date(Date.UTC(year, 0, 1));
  const yearEnd = new Date(Date.UTC(year + 1, 0, 1));
  const from = new Date(Date.UTC(year - MARGIN_YEARS, 0, 1));
  const to = new Date(Date.UTC(year + MARGIN_YEARS + 1, 0, 1));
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

  // A transit belongs to the year while it is within orb, including one building toward an exact pass the next year
  const cycles = transits(chart.points, from, to).filter(
    (c) => c.exact.length > 0 && c.start.getUTCFullYear() <= year && c.end.getUTCFullYear() >= year,
  );
  const links = linkCycles(cycles, allLunations, chart.points, birth);
  const scored = cycles.map((cycle) => ({ cycle, score: scoreTransit(cycle, ctx), links: links.get(cycle.id) ?? [] }));

  const yearLunations = allLunations.filter((l) => inYear(l.date, year)).map((l) => ({ l, hit: scoreLunation(l, ctx) }));
  const max = Math.max(...scored.map((s) => s.score), ...yearLunations.map((y) => y.hit?.score ?? 0));

  return {
    year,
    chart,
    periods,
    progressed,
    transits: scored.map((s) => ({ ...s, intensity: intensity(s.score, max) })).sort((a, b) => b.score - a.score),
    lunations: yearLunations.map(({ l, hit }) => (hit ? { ...l, touches: hit.natal, intensity: intensity(hit.score, max) } : l)),
    stations: allStations.filter((s) => inYear(s.date, year)),
    ingresses: ingresses(yearStart, yearEnd),
    // A day of margin around the UTC year, so each civil date of the year in the person's time zone is covered
    contacts: contacts(
      chart.points.filter((p) => !uncertain.includes(p.id)),
      new Date(Date.UTC(year - 1, 11, 31)),
      new Date(Date.UTC(year + 1, 0, 2)),
      periods.map((p) => p.profection.lord),
    ),
    moonDays: moonByDay(year, person.city.tz),
  };
}
