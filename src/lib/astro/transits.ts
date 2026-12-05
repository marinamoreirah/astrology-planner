import { ASPECTS, type AspectId, type PlanetId } from "./symbols";
import { arc, crossings, dayOf, track, windows, type Track } from "./search";

/*
 * Transits to a natal chart. A cycle groups every pass of one transiting point over one natal point
 * in one aspect: a slow planet that turns retrograde can touch the same degree three times, and that
 * is one story told in three dates, not three events.
 */

/** Points whose transits shape a year. The Sun, Mercury and Venus move too fast to time more than a day or two. */
export const TRANSITING = ["mars", "jupiter", "saturn", "uranus", "neptune", "pluto", "northNode"] as const;
export type TransitingId = (typeof TRANSITING)[number];

const TRANSIT_ASPECTS: AspectId[] = ["conjunction", "sextile", "square", "trine", "opposition"];

/** Orb in degrees: how close the transiting point must be for the transit to count as active. */
const ORB: Record<TransitingId, number> = { mars: 1, jupiter: 2, saturn: 2, uranus: 2, neptune: 2, pluto: 2, northNode: 2 };
/** The angles are the most sensitive points of a chart, so transits to them start one degree earlier. */
const ANGLES: PlanetId[] = ["asc", "mc"];
const ANGLE_ORB_BONUS = 1;

/** Orb for a transit from `transiting` to the natal point `natal`. */
export const orbFor = (transiting: TransitingId, natal: PlanetId) => ORB[transiting] + (ANGLES.includes(natal) ? ANGLE_ORB_BONUS : 0);

/**
 * Passes closer together than this many days belong to the same cycle. It spans one retrograde loop:
 * about two and a half months for Mars, under a year for the slow planets.
 */
const CYCLE_GAP_DAYS: Record<TransitingId, number> = { mars: 90, jupiter: 300, saturn: 300, uranus: 300, neptune: 300, pluto: 300, northNode: 300 };

export type TransitCycle = {
  id: string;
  transiting: TransitingId;
  aspect: AspectId;
  natal: PlanetId;
  /** The degree the transiting point aspects: the natal longitude plus or minus the aspect angle. */
  target: number;
  /** Closest approach to the exact aspect, in degrees (0 when it perfects). */
  closest: number;
  /** First and last day within orb (UTC). */
  start: Date;
  end: Date;
  /** Exact moments, in order. Empty when the planet came within orb and turned back before perfecting. */
  exact: Date[];
};

/**
 * Every transit cycle to the given natal points between `start` and `end`, in order of first contact.
 * A cycle that runs past either end is cut there, so search a window wider than the period shown (the
 * forecast starts two years either side and widens it until every cycle of the year fits) or passes outside
 * it will be missing.
 */
export function transits(natal: { id: PlanetId; longitude: number }[], start: Date, end: Date): TransitCycle[] {
  const cycles = TRANSITING.flatMap((id) => {
    const t = track(id, start, end);
    return natal.flatMap((point) => TRANSIT_ASPECTS.flatMap((aspect) => cyclesFor(t, id, point, aspect)));
  });
  return cycles.sort((a, b) => a.start.getTime() - b.start.getTime());
}

function cyclesFor(t: Track, transiting: TransitingId, point: { id: PlanetId; longitude: number }, aspect: AspectId): TransitCycle[] {
  const angle = ASPECTS[aspect].angle;
  // Conjunction and opposition have one target degree; the other aspects can form on either side
  const targets = angle === 0 || angle === 180 ? [point.longitude + angle] : [point.longitude + angle, point.longitude - angle];
  return targets.flatMap((target) => {
    const hits = crossings(t, target);
    return mergeWindows(windows(t, target, orbFor(transiting, point.id)), CYCLE_GAP_DAYS[transiting]).map(([first, last]) => {
      const from = dayOf(t, first - 1).getTime();
      const to = dayOf(t, last + 1).getTime();
      const exact = hits.filter((d) => d.getTime() >= from && d.getTime() <= to);
      const closest = exact.length ? 0 : Math.min(...t.longitudes.slice(first, last + 1).map((lon) => Math.abs(arc(lon, target))));
      return {
        id: `${transiting}-${aspect}-${point.id}-${dayOf(t, first).toISOString().slice(0, 10)}`,
        transiting,
        aspect,
        natal: point.id,
        target: ((target % 360) + 360) % 360,
        closest,
        start: dayOf(t, first),
        end: dayOf(t, last),
        exact,
      };
    });
  });
}

/** Joins day ranges separated by fewer than `gap` days. */
function mergeWindows(ranges: [number, number][], gap: number): [number, number][] {
  const merged: [number, number][] = [];
  for (const [a, b] of ranges) {
    const last = merged.at(-1);
    if (last && a - last[1] < gap) last[1] = b;
    else merged.push([a, b]);
  }
  return merged;
}
