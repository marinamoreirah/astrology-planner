import { ASPECTS, SIGN_ORDER, SIGN_RULER, signOf, type AspectId, type PlanetId, type SignId } from "./symbols";
import { houses } from "./houses";
import { positions } from "./ephemeris";
import { arc, crossings, track } from "./search";
import type { HouseSystem } from "@/lib/people/types";

/*
 * The year's background techniques. None of them dates events; they say which themes and planets the
 * year emphasizes, and the scoring uses that to raise the transits that touch them.
 */

const DAY = 86_400_000;
const YEAR = 365.2422 * DAY;

/** Annual profection: the Ascendant moves one sign per year of life, and that sign's ruler is the lord of the year. */
export type Profection = { house: number; sign: SignId; lord: PlanetId; from: Date };

/**
 * The profection in effect on `date`. Each profection year runs from one birthday to the next; a date before the
 * birth, as in the early months of the year someone is born, takes the first one.
 */
export function profection(birth: Date, ascendant: number, date: Date): Profection {
  const birthday = (age: number) => {
    const d = new Date(birth);
    d.setUTCFullYear(birth.getUTCFullYear() + age);
    return d;
  };
  let age = Math.max(0, date.getUTCFullYear() - birth.getUTCFullYear());
  if (age > 0 && birthday(age) > date) age--;
  const sign = SIGN_ORDER[(SIGN_ORDER.indexOf(signOf(ascendant)) + age) % 12];
  return { house: (age % 12) + 1, sign, lord: SIGN_RULER[sign], from: birthday(age) };
}

/**
 * The profections that cover a year, from `start` to `end` (excluded): the one running at its start and, from the
 * birthday on, the next one. A birthday at the very start of the year gives a single profection.
 */
export function profectionsIn(birth: Date, ascendant: number, start: Date, end: Date): (Profection & { until?: Date })[] {
  const first = profection(birth, ascendant, start);
  const last = profection(birth, ascendant, new Date(end.getTime() - 1));
  return first.house === last.house && first.sign === last.sign ? [first] : [{ ...first, until: last.from }, last];
}

/** Solar return: the chart of the moment the Sun comes back to its natal degree. */
export type SolarReturn = { date: Date; ascendant: number; angular: PlanetId[] };

/** Planets within this many degrees of an angle of the return chart count as angular (emphasized for the year). */
const ANGULAR_ORB = 8;

/** The Sun comes back to its natal degree within a day of the birthday; a few days either side always find it. */
const RETURN_SEARCH = 3 * DAY;

/** The solar return nearest to `birthday`, cast for the birth place. */
export function solarReturn(natalSun: number, birthday: Date, lat: number, lon: number, system: HouseSystem): SolarReturn | null {
  const near = birthday.getTime();
  const date = crossings(track("sun", new Date(near - RETURN_SEARCH), new Date(near + RETURN_SEARCH)), natalSun)[0];
  if (!date) return null;
  const h = houses(date, lat, lon, system);
  const angles = [h.asc, h.mc, h.asc + 180, h.mc + 180];
  const angular = positions(date)
    .filter((p) => angles.some((a) => Math.abs(arc(p.longitude, a)) <= ANGULAR_ORB))
    .map((p) => p.id);
  return { date, ascendant: h.asc, angular };
}

/** Secondary progressions: each day after birth stands for one year of life. */
export type ProgressedAspect = { progressed: PlanetId; aspect: AspectId; natal: PlanetId; orb: number };

const PROGRESSING: PlanetId[] = ["sun", "moon", "mercury", "venus", "mars"];
const PROGRESSED_ASPECTS: AspectId[] = ["conjunction", "opposition", "square", "trine", "sextile"];
/** Progressed aspects move about a degree a year, so one degree marks the year they are active. */
const PROGRESSED_ORB = 1;

/** Progressed personal planets in aspect to natal points on `date`. */
export function progressedAspects(birth: Date, natal: { id: PlanetId; longitude: number }[], date: Date): ProgressedAspect[] {
  const progressedDate = new Date(birth.getTime() + ((date.getTime() - birth.getTime()) / YEAR) * DAY);
  const progressed = positions(progressedDate).filter((p) => PROGRESSING.includes(p.id));
  return progressed.flatMap((p) =>
    natal.flatMap((n) =>
      PROGRESSED_ASPECTS.flatMap((aspect) => {
        const orb = Math.abs(Math.abs(arc(p.longitude, n.longitude)) - ASPECTS[aspect].angle);
        return orb <= PROGRESSED_ORB ? [{ progressed: p.id, aspect, natal: n.id, orb }] : [];
      }),
    ),
  );
}
