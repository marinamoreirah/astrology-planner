import {
  MakeTime,
  NextGlobalSolarEclipse,
  NextLunarEclipse,
  NextMoonQuarter,
  SearchGlobalSolarEclipse,
  SearchLunarEclipse,
  SearchMoonQuarter,
  type AstroTime,
} from "astronomy-engine";
import { eclipticLongitude } from "./ephemeris";
import type { Lunation, LunationKind } from "./types";

/* New, first quarter, full and last quarter Moons, with the eclipses that fall on them. */

const QUARTERS: LunationKind[] = ["new", "firstQuarter", "full", "lastQuarter"];
const TWO_DAYS = 2 * 86_400_000;

export type LunationEvent = {
  date: Date;
  kind: LunationKind;
  /** Ecliptic longitude of the Moon at the exact phase. */
  longitude: number;
  eclipse?: Lunation["eclipse"];
};

export function lunations(start: Date, end: Date): LunationEvent[] {
  const eclipses = eclipsesBetween(start, end);
  const found: LunationEvent[] = [];
  for (let q = SearchMoonQuarter(start); q.time.date < end; q = NextMoonQuarter(q)) {
    const date = q.time.date;
    const eclipse = eclipses.find((e) => e.quarter === q.quarter && Math.abs(e.date.getTime() - date.getTime()) < TWO_DAYS);
    found.push({ date, kind: QUARTERS[q.quarter], longitude: eclipticLongitude("moon", q.time), ...(eclipse && { eclipse: eclipse.kind }) });
  }
  return found;
}

/** Solar eclipses fall on new Moons (quarter 0) and lunar eclipses on full Moons (quarter 2). */
function eclipsesBetween(start: Date, end: Date) {
  const list: { date: Date; quarter: number; kind: NonNullable<Lunation["eclipse"]> }[] = [];
  const within = (t: AstroTime) => t.date < end;
  for (let e = SearchGlobalSolarEclipse(MakeTime(start)); within(e.peak); e = NextGlobalSolarEclipse(e.peak)) {
    list.push({ date: e.peak.date, quarter: 0, kind: `solar-${e.kind}` as NonNullable<Lunation["eclipse"]> });
  }
  for (let e = SearchLunarEclipse(MakeTime(start)); within(e.peak); e = NextLunarEclipse(e.peak)) {
    list.push({ date: e.peak.date, quarter: 2, kind: `lunar-${e.kind}` as NonNullable<Lunation["eclipse"]> });
  }
  return list;
}
