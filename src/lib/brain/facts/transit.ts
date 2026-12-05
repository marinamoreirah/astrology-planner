import { ASPECTS } from "@/lib/astro/symbols";
import type { ScoredTransit } from "@/lib/forecast/year";
import type { FactsContext } from "./context";
import type { TransitFacts } from "./types";

/** A transit cycle as the LLM reads it. `orb: false` leaves out the orb limits, for the spans (see TransitFacts). */
export function transitFacts({ f, t, civil, planet, signAt }: FactsContext, { cycle, intensity, links }: ScoredTransit, { orb = true } = {}): TransitFacts {
  const natal = f.chart.points.find((p) => p.id === cycle.natal);
  const opening = links.find((l) => l.kind === "opening");
  return {
    transiting: planet(cycle.transiting),
    aspect: t.aspects[cycle.aspect],
    natalPoint: { name: planet(cycle.natal), sign: natal ? signAt(natal.longitude) : "?", house: natal?.house },
    transitingSign: signAt(cycle.target),
    nature: ASPECTS[cycle.aspect].nature,
    intensity,
    ...(orb && { inOrbFrom: civil(cycle.start), inOrbUntil: civil(cycle.end) }),
    exactPasses: cycle.exact.map(civil),
    cycleOpenedOn: opening && civil(opening.date),
    eclipsesOnTheAxis: links.filter((l) => l.kind === "eclipse").map((l) => civil(l.date)),
    moonsOnTheDegree: links.filter((l) => l.kind === "lunation").map((l) => civil(l.date)),
  };
}
