import { DateTime } from "luxon";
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
const PERSONAL: PlanetId[] = ["sun", "moon", "mercury", "venus", "mars", "asc", "mc"];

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

/**
 * The Moon at local noon of each day of `year` in time zone `tz`, labeled with the civil date (yyyy-mm-dd):
 * its sign and natal house for that day as the person lives it.
 */
export function moonByDay(year: number, tz: string): { date: string; longitude: number }[] {
  const days: { date: string; longitude: number }[] = [];
  for (let d = DateTime.fromObject({ year, month: 1, day: 1, hour: 12 }, { zone: tz }); d.year === year; d = d.plus({ days: 1 })) {
    days.push({ date: d.toISODate()!, longitude: longitudeAt("moon", d.toJSDate()) });
  }
  return days;
}
