import type { ScoredTransit, YearPeriod } from "@/lib/forecast/year";
import type { FactsContext } from "./context";
import { transitFacts } from "./transit";
import type { PeriodBackground, PeriodFacts, YearFacts } from "./types";

/** Transits listed for a period's theme: its strongest, which the theme should reflect. */
const PERIOD_TRANSITS = 6;

/** A part of the year as its background: the profection and the solar return in force. */
const background = ({ t, civil, planet, signAt }: FactsContext, p: YearPeriod): PeriodBackground => ({
  from: civil(p.from),
  until: p.until && civil(p.until),
  profection: { house: p.profection.house, sign: t.signs[p.profection.sign], lordOfTheYear: planet(p.profection.lord) },
  solarReturn: p.solarReturn
    ? { date: civil(p.solarReturn.date), risingSign: signAt(p.solarReturn.ascendant), planetsOnTheAngles: p.solarReturn.angular.map(planet) }
    : undefined,
});

/** The whole year: its periods, progressions, key transits and eclipses. */
export function yearFacts(ctx: FactsContext, keyTransits: ScoredTransit[]): YearFacts {
  const { f, t, civil, planet } = ctx;
  return {
    year: f.year,
    periods: f.periods.map((p) => background(ctx, p)),
    progressions: f.progressed.map((p) => ({ progressed: planet(p.progressed), aspect: t.aspects[p.aspect], natal: planet(p.natal) })),
    keyTransits: keyTransits.map((s) => transitFacts(ctx, s)),
    eclipses: f.lunations
      .filter((l) => l.eclipse)
      .map((l) => ({ date: civil(l.date), kind: l.eclipse!, touches: l.touches && planet(l.touches) })),
  };
}

/** One part of the year, with the transits that perfect in it; null when the year has no such part. */
export function periodFacts(ctx: FactsContext, index: number): PeriodFacts | null {
  const { f, inYear } = ctx;
  const p = f.periods[index];
  if (!p) return null;
  const inPeriod = (d: Date) => d >= p.from && (!p.until || d < p.until) && inYear(d);
  return {
    year: f.year,
    ...background(ctx, p),
    transitsExactInPeriod: f.transits
      .filter((s) => s.cycle.exact.some(inPeriod))
      .slice(0, PERIOD_TRANSITS)
      .map((s) => transitFacts(ctx, s)),
  };
}
