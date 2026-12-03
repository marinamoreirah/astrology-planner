import { MakeTime } from "astronomy-engine";
import { eclipticLongitude, meanNorthNode, type BodyId } from "./ephemeris";

/*
 * Event search. Each moving point is sampled once per day over the whole window, then every event
 * (an exact aspect, a station, an ingress) is found where the samples change sign and refined by
 * bisection to the minute. Sampling once keeps a five-year search to a few thousand ephemeris calls.
 */

export type MovingId = BodyId | "northNode";

const DAY = 86_400_000;
const MINUTE = 60_000;

/** Signed shortest arc from `b` to `a`, in (-180, 180]. */
export const arc = (a: number, b: number) => ((a - b + 540) % 360) - 180;

export function longitudeAt(id: MovingId, date: Date): number {
  const time = MakeTime(date);
  return id === "northNode" ? meanNorthNode(time) : eclipticLongitude(id, time);
}

/** Daily motion in degrees at `date` (negative while retrograde). */
export function speedAt(id: MovingId, date: Date): number {
  return arc(longitudeAt(id, new Date(date.getTime() + DAY / 2)), longitudeAt(id, new Date(date.getTime() - DAY / 2)));
}

/** Longitudes of a point at 00:00 UTC on every day of the window. */
export type Track = { id: MovingId; start: Date; longitudes: number[] };

export function track(id: MovingId, start: Date, end: Date): Track {
  const days = Math.ceil((end.getTime() - start.getTime()) / DAY);
  return { id, start, longitudes: Array.from({ length: days + 1 }, (_, i) => longitudeAt(id, dayOf({ start }, i))) };
}

export const dayOf = (t: Pick<Track, "start">, i: number) => new Date(t.start.getTime() + i * DAY);

/** The moment within [a, b] where `f` crosses zero, to the minute. `f(a)` and `f(b)` must differ in sign. */
export function refine(f: (date: Date) => number, a: Date, b: Date): Date {
  let lo = a.getTime();
  let hi = b.getTime();
  const sLo = Math.sign(f(a));
  while (hi - lo > MINUTE) {
    const mid = (lo + hi) / 2;
    if (Math.sign(f(new Date(mid))) === sLo) lo = mid;
    else hi = mid;
  }
  return new Date((lo + hi) / 2);
}

/**
 * Every moment the point reaches `target` longitude. Sign changes caused by wrapping around ±180°
 * (the point being on the far side of the zodiac) are ignored.
 */
export function crossings(t: Track, target: number): Date[] {
  const hits: Date[] = [];
  for (let i = 1; i < t.longitudes.length; i++) {
    const a = arc(t.longitudes[i - 1], target);
    const b = arc(t.longitudes[i], target);
    if (Math.sign(a) !== Math.sign(b) && Math.abs(a - b) < 90) {
      hits.push(refine((d) => arc(longitudeAt(t.id, d), target), dayOf(t, i - 1), dayOf(t, i)));
    }
  }
  return hits;
}

/** Contiguous day ranges where the point stays within `orb` of `target`, as [first, last] day indexes. */
export function windows(t: Track, target: number, orb: number): [number, number][] {
  const ranges: [number, number][] = [];
  t.longitudes.forEach((lon, i) => {
    if (Math.abs(arc(lon, target)) > orb) return;
    const last = ranges.at(-1);
    if (last && last[1] === i - 1) last[1] = i;
    else ranges.push([i, i]);
  });
  return ranges;
}
