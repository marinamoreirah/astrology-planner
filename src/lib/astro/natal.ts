import type { Person } from "@/lib/people/types";
import type { NatalChartView, NatalPoint } from "./types";
import { aspectsAmong } from "./aspects";
import { positions } from "./ephemeris";
import { houseOf, houses } from "./houses";
import { birthInstant } from "./time";

/** Bumped whenever the calculation changes, so cached results built with older code can be discarded. */
export const ENGINE_VERSION = 1;

/**
 * The natal chart of a person, in the shape the UI consumes.
 * With an unknown birth time the chart is drawn for local noon and has no houses or angles.
 */
export function natalChart(person: Pick<Person, "name" | "birthDate" | "birthTime" | "timePrecision" | "city" | "houseSystem">): NatalChartView {
  const instant = birthInstant(person.birthDate, person.birthTime, person.timePrecision, person.city.tz);
  const bodies = positions(instant);

  if (person.timePrecision === "unknown") {
    const points: NatalPoint[] = bodies.map((b) => ({ id: b.id, longitude: b.longitude, retrograde: b.speed < 0 || undefined }));
    return { name: person.name, points, cusps: [], aspects: aspectsAmong(points) };
  }

  const h = houses(instant, person.city.lat, person.city.lon, person.houseSystem);
  const points: NatalPoint[] = [
    ...bodies.map((b) => ({
      id: b.id,
      longitude: b.longitude,
      house: houseOf(b.longitude, h.cusps),
      // The mean node always moves backwards; flag only planets
      retrograde: (b.id !== "northNode" && b.speed < 0) || undefined,
    })),
    { id: "asc", longitude: h.asc },
    { id: "mc", longitude: h.mc },
  ];
  return { name: person.name, points, cusps: h.cusps, aspects: aspectsAmong(points) };
}
