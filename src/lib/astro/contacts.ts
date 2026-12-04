import { ASPECTS, type AspectId, type PlanetId } from "./symbols";
import { crossings, longitudeAt, track } from "./search";

/*
 * Contacts: the fast planets (the Moon, Sun, Mercury and Venus) perfecting an aspect to a personal point of
 * the chart. They last hours to a few days, so they never shape a year; they set the rhythm of a day and a
 * week, which is how an astrologer tells one day from the next. Slow transits stay in transits.ts.
 */

export const FAST = ["moon", "sun", "mercury", "venus"] as const;
export type FastId = (typeof FAST)[number];

export type Contact = { transiting: FastId; aspect: AspectId; natal: PlanetId; date: Date };

const MAJOR: AspectId[] = ["conjunction", "sextile", "square", "trine", "opposition"];

/**
 * The points a fast contact counts on: the luminaries, the personal planets and the angles. Slow natal planets
 * are touched by the Moon every few days for everyone born that year, so they would only add noise.
 */
export const PERSONAL: PlanetId[] = ["sun", "moon", "mercury", "venus", "mars", "asc", "mc"];

/** Every exact contact between `start` and `end`, in order. `extra` adds natal points, such as the lord of the year. */
export function contacts(natal: { id: PlanetId; longitude: number }[], start: Date, end: Date, extra: PlanetId[] = []): Contact[] {
  const points = natal.filter((p) => PERSONAL.includes(p.id) || extra.includes(p.id));
  return FAST.flatMap((transiting) => {
    const t = track(transiting, start, end);
    return points.flatMap((point) =>
      MAJOR.flatMap((aspect) => {
        const angle = ASPECTS[aspect].angle;
        const targets = angle === 0 || angle === 180 ? [point.longitude + angle] : [point.longitude + angle, point.longitude - angle];
        return targets.flatMap((target) => crossings(t, target).map((date) => ({ transiting, aspect, natal: point.id, date })));
      }),
    );
  }).sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** The Moon's longitude at noon UTC of each day from `start` to `end`: its sign and natal house for the day. */
export function moonByDay(start: Date, end: Date): { date: Date; longitude: number }[] {
  const days: { date: Date; longitude: number }[] = [];
  for (let d = new Date(start); d < end; d = new Date(d.getTime() + 86_400_000)) {
    const noon = new Date(d.getTime() + 12 * 3_600_000);
    days.push({ date: d, longitude: longitudeAt("moon", noon) });
  }
  return days;
}
