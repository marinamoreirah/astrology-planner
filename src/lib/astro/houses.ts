import { e_tilt, MakeTime, SiderealTime } from "astronomy-engine";
import type { HouseSystem } from "@/lib/people/types";

const RAD = Math.PI / 180;
const norm = (deg: number) => ((deg % 360) + 360) % 360;
const sin = (d: number) => Math.sin(d * RAD);
const cos = (d: number) => Math.cos(d * RAD);
const tan = (d: number) => Math.tan(d * RAD);

/** Ecliptic longitude of the point on the ecliptic with right ascension `ra`. */
const longitudeFromRA = (ra: number, obliquity: number) => norm(Math.atan2(sin(ra), cos(ra) * cos(obliquity)) / RAD);

export type Houses = {
  asc: number;
  mc: number;
  /** Cusps 1..12 as ecliptic longitudes. */
  cusps: number[];
  /** The system actually used: Placidus has no solution near the poles and falls back to whole sign. */
  system: HouseSystem;
};

/** Angles and house cusps for a moment and a place (latitude and longitude in degrees, east positive). */
export function houses(date: Date, lat: number, lon: number, system: HouseSystem): Houses {
  const time = MakeTime(date);
  const obliquity = e_tilt(time).tobl; // true obliquity of date
  const ramc = norm(SiderealTime(time) * 15 + lon); // local apparent sidereal time, in degrees
  const mc = longitudeFromRA(ramc, obliquity);
  const asc = norm(Math.atan2(cos(ramc), -(sin(ramc) * cos(obliquity) + tan(lat) * sin(obliquity))) / RAD);

  if (system === "placidus") {
    const cusps = placidus(ramc, lat, obliquity, asc, mc);
    if (cusps) return { asc, mc, cusps, system };
  }
  return { asc, mc, cusps: wholeSign(asc), system: "wholeSign" };
}

/** Whole sign: the rising sign is the 1st house, and each following sign is the next house. */
function wholeSign(asc: number) {
  const first = Math.floor(asc / 30) * 30;
  return Array.from({ length: 12 }, (_, i) => norm(first + i * 30));
}

/**
 * Placidus: the 11th and 12th cusps trisect the diurnal semi-arc between MC and ASC, the 2nd and 3rd
 * the nocturnal semi-arc between ASC and IC. Each cusp depends on its own declination, so it is solved
 * by iteration. Returns null where the semi-arcs are undefined (beyond about ±66° latitude).
 */
function placidus(ramc: number, lat: number, obliquity: number, asc: number, mc: number): number[] | null {
  const cusp = (fraction: number, above: boolean) => {
    let lon = norm(mc + (above ? 90 : 180) * fraction);
    for (let i = 0; i < 30; i++) {
      const dec = Math.asin(sin(obliquity) * sin(lon)) / RAD;
      const x = tan(lat) * tan(dec);
      if (Math.abs(x) > 1) return NaN;
      const ad = Math.asin(x) / RAD; // ascensional difference
      const ra = above ? ramc + (90 + ad) * fraction : ramc + 180 - (90 - ad) * (1 - fraction);
      const next = longitudeFromRA(ra, obliquity);
      if (Math.abs(((next - lon + 540) % 360) - 180) < 1e-7) return next;
      lon = next;
    }
    return lon;
  };
  const c11 = cusp(1 / 3, true);
  const c12 = cusp(2 / 3, true);
  const c2 = cusp(1 / 3, false);
  const c3 = cusp(2 / 3, false);
  if ([c11, c12, c2, c3].some(Number.isNaN)) return null;
  const opposite = (d: number) => norm(d + 180);
  return [asc, c2, c3, opposite(mc), opposite(c11), opposite(c12), opposite(asc), opposite(c2), opposite(c3), mc, c11, c12];
}

/** House (1–12) that contains `longitude`, given the 12 cusps. */
export function houseOf(longitude: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const span = norm(end - start);
    if (norm(longitude - start) < span) return i + 1;
  }
  return 12;
}

/** The house a longitude falls in, or undefined for a chart cast without a birth time, which has no cusps. */
export const houseIn = (longitude: number, cusps: number[]) => (cusps.length ? houseOf(longitude, cusps) : undefined);
