import { ASPECTS, ASPECT_IDS, type AspectId, type PlanetId } from "./symbols";

/** Maximum orb per aspect, in degrees. Wider for the Sun and the Moon, the most personal points. */
const ORB: Record<AspectId, number> = { conjunction: 8, opposition: 8, square: 7, trine: 7, sextile: 5, quincunx: 3 };
const LUMINARY_BONUS = 2;
const LUMINARIES: PlanetId[] = ["sun", "moon"];

/** Pairs that are always in the same relation by definition, so their "aspect" says nothing. */
const SKIP = new Set(["asc-mc", "mc-asc"]);

export type Aspect = { a: PlanetId; b: PlanetId; aspect: AspectId; orb: number };

/** The closest major aspect (or quincunx) between two longitudes, if it is within orb. */
export function aspectBetween(a: { id: PlanetId; longitude: number }, b: { id: PlanetId; longitude: number }): Aspect | null {
  const separation = Math.abs(((b.longitude - a.longitude + 540) % 360) - 180);
  const bonus = LUMINARIES.includes(a.id) || LUMINARIES.includes(b.id) ? LUMINARY_BONUS : 0;
  let best: Aspect | null = null;
  for (const id of ASPECT_IDS) {
    const orb = Math.abs(separation - ASPECTS[id].angle);
    if (orb <= ORB[id] + bonus && (!best || orb < best.orb)) best = { a: a.id, b: b.id, aspect: id, orb: Math.round(orb * 10) / 10 };
  }
  return best;
}

/** Every aspect among a set of points, tightest first. */
export function aspectsAmong(points: { id: PlanetId; longitude: number }[]): Aspect[] {
  const found: Aspect[] = [];
  points.forEach((a, i) =>
    points.slice(i + 1).forEach((b) => {
      if (SKIP.has(`${a.id}-${b.id}`)) return;
      const aspect = aspectBetween(a, b);
      if (aspect) found.push(aspect);
    }),
  );
  return found.sort((x, y) => x.orb - y.orb);
}
