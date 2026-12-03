import type { LunationEvent } from "@/lib/astro/lunations";
import type { PlanetId } from "@/lib/astro/symbols";
import { arc, crossings, track, type Track } from "@/lib/astro/search";
import type { TransitCycle, TransitingId } from "@/lib/astro/transits";

/*
 * Links that place a transit inside its longer story:
 * - "opening": the last conjunction of the same planet to the same natal point, which opened the cycle
 *   this aspect belongs to (a Saturn square echoes the Saturn conjunction about seven years before);
 * - "eclipse": eclipses on the axis of the aspected degree, which tend to come in series;
 * - "lunation": New and Full Moons on the aspected degree while the transit is active, which retrigger it.
 * The passes of the transit itself are already in `cycle.exact`.
 */

/** Distance between a longitude and an axis (a degree and its opposite), 0–90. */
const axisDistance = (a: number, b: number) => {
  const d = Math.abs(arc(a, b));
  return Math.min(d, 180 - d);
};

export type CycleLink = { kind: "opening" | "eclipse" | "lunation"; date: Date };

/** Points whose full cycle fits in a lifetime and whose phases astrologers follow. */
const CYCLING: TransitingId[] = ["jupiter", "saturn", "northNode"];
const ECLIPSE_AXIS_ORB = 5;
const LUNATION_ORB = 2;

export function linkCycles(cycles: TransitCycle[], lunations: LunationEvent[], natal: { id: PlanetId; longitude: number }[], birth: Date) {
  const end = new Date(Math.max(...cycles.map((c) => c.end.getTime()), birth.getTime()));
  // Each planet is tracked once from birth, and each of its conjunctions to a natal point is searched once
  const tracks = new Map<TransitingId, Track>();
  const conjunctions = new Map<string, Date[]>();
  const conjunctionsOf = (id: TransitingId, natalId: PlanetId, longitude: number) => {
    const key = `${id}-${natalId}`;
    if (!conjunctions.has(key)) {
      if (!tracks.has(id)) tracks.set(id, track(id, birth, end));
      conjunctions.set(key, crossings(tracks.get(id)!, longitude));
    }
    return conjunctions.get(key)!;
  };

  return new Map(
    cycles.map((cycle) => {
      const links: CycleLink[] = [];
      const natalLon = natal.find((p) => p.id === cycle.natal)?.longitude;

      if (CYCLING.includes(cycle.transiting) && natalLon !== undefined) {
        const opening = conjunctionsOf(cycle.transiting, cycle.natal, natalLon).filter((d) => d < cycle.start).at(-1);
        if (opening) links.push({ kind: "opening", date: opening });
      }
      for (const l of lunations) {
        if (l.eclipse && axisDistance(l.longitude, cycle.target) <= ECLIPSE_AXIS_ORB) links.push({ kind: "eclipse", date: l.date });
        else if (
          !l.eclipse &&
          (l.kind === "new" || l.kind === "full") &&
          l.date >= cycle.start &&
          l.date <= cycle.end &&
          Math.abs(arc(l.longitude, cycle.target)) <= LUNATION_ORB
        ) {
          links.push({ kind: "lunation", date: l.date });
        }
      }
      return [cycle.id, links.sort((a, b) => a.date.getTime() - b.date.getTime())] as const;
    }),
  );
}
