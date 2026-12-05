import type { AspectId, PlanetId } from "@/lib/astro/symbols";
import type { LunationEvent } from "@/lib/astro/lunations";
import type { Station } from "@/lib/astro/sky";
import { arc } from "@/lib/astro/search";
import { orbFor, type TransitCycle, type TransitingId } from "@/lib/astro/transits";

/*
 * How much each event of the year matters for one chart. Every weight lives here, and the reasoning
 * behind each one is in docs/research/transit-scoring.md. The score is
 *   transiting point × natal point × aspect × proximity × emphasis,
 * and only its order matters: intensities (1–5) are relative to the strongest event of the chart.
 */

/** Slower transiting points shape longer stretches of life (Brady, rule 1). */
const TRANSITING_WEIGHT: Record<TransitingId, number> = { pluto: 10, neptune: 10, uranus: 10, saturn: 8, jupiter: 6, northNode: 5, mars: 3 };

/** Personal points weigh more; slow natal planets are shared by a whole generation (Brady, rule 2). */
const NATAL_WEIGHT: Partial<Record<PlanetId, number>> = {
  sun: 3, moon: 3, asc: 3, mc: 3,
  mercury: 2, venus: 2, mars: 2,
  jupiter: 1, saturn: 1,
  uranus: 0.5, neptune: 0.5, pluto: 0.5, northNode: 0.5,
};
/** The ruler of the Ascendant speaks for the whole chart, so it weighs like the angles. */
const ASC_RULER_WEIGHT = 3;

/** Brady, rule 3: conjunction and opposition first, square and trine next, sextile last. */
const ASPECT_WEIGHT: Partial<Record<AspectId, number>> = { conjunction: 1, opposition: 1, square: 0.8, trine: 0.8, sextile: 0.5 };

/** Emphasis multipliers. */
const EXTRA_PASS = 0.2; // per pass after the first: the three passes of a retrograde loop give ×1.4
const MAX_PASSES = 3;
const STATION_ORB = 1; // degrees from the aspected point
const STATION_BONUS = 1.5;
const YEAR_LORD_BONUS = 1.5; // the lord of the year in annual profections, transiting or transited
const AGREEMENT_BONUS = 1.3; // a natal point that other techniques of the year also emphasize
const MAX_EMPHASIS = 2.5; // bonuses alone can never lift a minor transit to the top
/**
 * Points whose position depends on a birth time that is not known exactly: the angles with an approximate
 * time (they move a degree every four minutes), the Moon with an unknown one (up to 6.5° either side of noon).
 * Their transits still show, at half weight.
 */
const UNCERTAIN_FACTOR = 0.5;

/**
 * Eclipses and lunations count only as conjunctions to a natal point. An eclipse on one scores like a slow
 * transit (Saturn's weight), and both take the year's bonuses: the lord of the year and the other techniques.
 */
const ECLIPSE_WEIGHT = 8;
const LUNATION_WEIGHT = 2;
const LUNATION_ORB = 3;
const WIDE_LUNATION_ORB = 5; // eclipses on the luminaries and angles
const WIDE_POINTS: PlanetId[] = ["sun", "moon", "asc", "mc"];

/** What the chart says about itself and what the other techniques of the year point to. */
export type ScoreContext = {
  natal: { id: PlanetId; longitude: number }[];
  ascRuler?: PlanetId;
  /**
   * The year split at the birthday: the lord of the year (annual profection) and the planets on the angles of
   * the solar return in force, each counting only for transits that perfect within its period.
   */
  periods?: { from: Date; until?: Date; lord: PlanetId; angular: PlanetId[] }[];
  /** Natal points touched by the year's secondary progressions. */
  emphasized?: PlanetId[];
  /** Natal points placed by an uncertain birth time. */
  uncertain?: PlanetId[];
  stations: Station[];
};

const natalWeight = (id: PlanetId, ctx: ScoreContext) =>
  (id === ctx.ascRuler ? ASC_RULER_WEIGHT : (NATAL_WEIGHT[id] ?? 1)) * (ctx.uncertain?.includes(id) ? UNCERTAIN_FACTOR : 1);

/**
 * The year's other techniques on an event that touches `natal` on `dates`: the lord of the year, as the point
 * touched or the planet moving, and agreement with the progressions and the solar return. A period counts only
 * when the event falls within it.
 */
function yearBonus(ctx: ScoreContext, dates: Date[], natal: PlanetId, moving?: TransitingId) {
  const periods = (ctx.periods ?? []).filter((p) => dates.some((d) => d >= p.from && (!p.until || d < p.until)));
  const lord = periods.some((p) => moving === p.lord || natal === p.lord);
  const agrees = !!ctx.emphasized?.includes(natal) || periods.some((p) => p.angular.includes(natal));
  return (lord ? YEAR_LORD_BONUS : 1) * (agrees ? AGREEMENT_BONUS : 1);
}

export function scoreTransit(cycle: TransitCycle, ctx: ScoreContext): number {
  const proximity = 1 - cycle.closest / orbFor(cycle.transiting, cycle.natal);
  const passes = Math.min(Math.max(cycle.exact.length, 1), MAX_PASSES);
  const stationed = ctx.stations.some(
    (s) => s.body === cycle.transiting && s.date >= cycle.start && s.date <= cycle.end && Math.abs(arc(s.longitude, cycle.target)) <= STATION_ORB,
  );
  const emphasis = Math.min(
    (1 + EXTRA_PASS * (passes - 1)) * (stationed ? STATION_BONUS : 1) * yearBonus(ctx, cycle.exact, cycle.natal, cycle.transiting),
    MAX_EMPHASIS,
  );
  return TRANSITING_WEIGHT[cycle.transiting] * natalWeight(cycle.natal, ctx) * (ASPECT_WEIGHT[cycle.aspect] ?? 0) * proximity * emphasis;
}

/** The natal point a lunation falls on, and its score; null when it touches nothing. */
export function scoreLunation(l: LunationEvent, ctx: ScoreContext): { natal: PlanetId; score: number } | null {
  let best: { natal: PlanetId; score: number } | null = null;
  for (const p of ctx.natal) {
    const orb = l.eclipse && WIDE_POINTS.includes(p.id) ? WIDE_LUNATION_ORB : LUNATION_ORB;
    const distance = Math.abs(arc(l.longitude, p.longitude));
    if (distance > orb) continue;
    const score = (l.eclipse ? ECLIPSE_WEIGHT : LUNATION_WEIGHT) * natalWeight(p.id, ctx) * (1 - distance / orb) * yearBonus(ctx, [l.date], p.id);
    if (!best || score > best.score) best = { natal: p.id, score };
  }
  return best;
}

/** Intensity 1–5 relative to the strongest event of the chart. */
export function intensity(score: number, max: number): number {
  return max > 0 ? Math.min(5, Math.max(1, Math.ceil((5 * score) / max))) : 1;
}
