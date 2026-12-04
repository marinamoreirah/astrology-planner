import "server-only";
import type { Person } from "@/lib/people/types";
import { yearForecast, type YearForecast } from "./year";

/*
 * The forecast takes about a second, and the plan page and its readings ask for the same one many times
 * in a row, so the last few stay in memory. The key holds everything the forecast depends on, so editing a
 * person's birth data simply misses the old entry.
 */

const forecasts = new Map<string, YearForecast>();
const MAX_FORECASTS = 8;

export function cachedForecast(person: Person, year: number): YearForecast {
  const key = JSON.stringify([person.birthDate, person.birthTime, person.timePrecision, person.city, person.houseSystem, year]);
  let f = forecasts.get(key);
  if (!f) {
    f = yearForecast(person, year);
    if (forecasts.size >= MAX_FORECASTS) forecasts.delete(forecasts.keys().next().value!);
    forecasts.set(key, f);
  }
  return f;
}
