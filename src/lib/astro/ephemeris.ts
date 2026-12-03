import { Body, GeoVector, MakeTime, RotateVector, Rotation_EQJ_ECT, SphereFromVector, type AstroTime } from "astronomy-engine";
import type { PlanetId } from "./symbols";

/** Bodies the engine positions directly. Chiron is not available in astronomy-engine yet (ADR 0002). */
export const BODIES = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"] as const;
export type BodyId = (typeof BODIES)[number];

const ENGINE_BODY: Record<BodyId, Body> = {
  sun: Body.Sun,
  moon: Body.Moon,
  mercury: Body.Mercury,
  venus: Body.Venus,
  mars: Body.Mars,
  jupiter: Body.Jupiter,
  saturn: Body.Saturn,
  uranus: Body.Uranus,
  neptune: Body.Neptune,
  pluto: Body.Pluto,
};

const norm = (deg: number) => ((deg % 360) + 360) % 360;

/**
 * Geocentric ecliptic longitude in the tropical zodiac: true ecliptic and equinox of date, with aberration.
 * astronomy-engine works in the J2000 equator (EQJ); Rotation_EQJ_ECT moves it to the ecliptic of date.
 */
export function eclipticLongitude(body: BodyId, time: AstroTime): number {
  const eqj = GeoVector(ENGINE_BODY[body], time, true);
  return norm(SphereFromVector(RotateVector(Rotation_EQJ_ECT(time), eqj)).lon);
}

/** Mean lunar node (Meeus, Astronomical Algorithms, 47.7). The true node wobbles around it by about 1.5°. */
export function meanNorthNode(time: AstroTime): number {
  const T = time.tt / 36525; // Julian centuries of Terrestrial Time since J2000
  return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441 - (T * T * T * T) / 60616000);
}

/** Longitude and daily motion of every body at `date`. A negative speed means the body is retrograde. */
export function positions(date: Date): { id: PlanetId; longitude: number; speed: number }[] {
  const now = MakeTime(date);
  const before = now.AddDays(-0.5);
  const after = now.AddDays(0.5);
  const motion = (a: number, b: number) => ((b - a + 540) % 360) - 180; // shortest signed arc

  const bodies = BODIES.map((id) => ({
    id,
    longitude: eclipticLongitude(id, now),
    speed: motion(eclipticLongitude(id, before), eclipticLongitude(id, after)),
  }));
  const node = { id: "northNode" as const, longitude: meanNorthNode(now), speed: motion(meanNorthNode(before), meanNorthNode(after)) };
  return [...bodies, node];
}
