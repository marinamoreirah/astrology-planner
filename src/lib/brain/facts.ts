import { DateTime } from "luxon";
import { ASPECTS, signOf, type PlanetId } from "@/lib/astro/symbols";
import type { ScoredTransit, YearForecast } from "@/lib/forecast/year";

/*
 * The facts sent to the LLM. Privacy rule (AGENTS.md): only what the interpretation needs. No name, birth
 * date, birth time or place ever leaves the machine; the chart appears only as the signs and houses of the
 * points a transit touches, and dates are the civil dates of the events themselves.
 */

export type TransitFacts = {
  transiting: PlanetId;
  aspect: string;
  natalPoint: { id: PlanetId; sign: string; house?: number };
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
  profection?: { house: number; sign: string; lordOfTheYear: PlanetId };
  solarReturn?: { date: string; risingSign: string; planetsOnTheAngles: PlanetId[] };
  progressions: { progressed: PlanetId; aspect: string; natal: PlanetId }[];
  keyTransits: TransitFacts[];
  eclipses: { date: string; kind: string; touches?: PlanetId }[];
};

export function factsBuilder(f: YearForecast, tz: string) {
  const civil = (d: Date) => DateTime.fromJSDate(d).setZone(tz).toISODate()!;
  const point = (id: PlanetId) => f.chart.points.find((p) => p.id === id);

  const transit = ({ cycle, intensity, links }: ScoredTransit): TransitFacts => {
    const natal = point(cycle.natal);
    const opening = links.find((l) => l.kind === "opening");
    return {
      transiting: cycle.transiting,
      aspect: cycle.aspect,
      natalPoint: { id: cycle.natal, sign: natal ? signOf(natal.longitude) : "unknown", house: natal?.house },
      transitingSign: signOf(cycle.target),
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

  const year = (keyTransits: ScoredTransit[]): YearFacts => ({
    year: f.year,
    profection: f.profection ? { house: f.profection.house, sign: f.profection.sign, lordOfTheYear: f.profection.lord } : undefined,
    solarReturn: f.solarReturn
      ? { date: civil(f.solarReturn.date), risingSign: signOf(f.solarReturn.ascendant), planetsOnTheAngles: f.solarReturn.angular }
      : undefined,
    progressions: f.progressed.map((p) => ({ progressed: p.progressed, aspect: p.aspect, natal: p.natal })),
    keyTransits: keyTransits.map(transit),
    eclipses: f.lunations.filter((l) => l.eclipse).map((l) => ({ date: civil(l.date), kind: l.eclipse!, touches: l.touches })),
  });

  return { transit, year };
}
