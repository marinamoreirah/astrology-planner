import type { Dictionary } from "@/i18n/dictionaries";
import { houseIn } from "@/lib/astro/houses";
import { signOf, type PlanetId } from "@/lib/astro/symbols";
import { civilDate, planYear } from "@/lib/forecast/dates";
import type { YearForecast } from "@/lib/forecast/year";

/** What every level of facts reads: the year's facts, the reading's language and the person's calendar. */
export type FactsContext = {
  f: YearForecast;
  t: Dictionary;
  tz: string;
  /** The civil date (yyyy-mm-dd) of an instant in the person's time zone. */
  civil: (d: Date) => string;
  /** Whether an instant falls in the plan's year, on the person's calendar. */
  inYear: (d: Date) => boolean;
  planet: (id: PlanetId) => string;
  /** The sign a longitude falls in, by name. */
  signAt: (longitude: number) => string;
  /** The natal house a longitude falls in; none without a birth time. */
  houseAt: (longitude: number) => number | undefined;
};

export const factsContext = (f: YearForecast, tz: string, t: Dictionary): FactsContext => ({
  f,
  t,
  tz,
  civil: (d) => civilDate(d, tz),
  inYear: planYear(f.year, tz).has,
  planet: (id) => t.planets[id],
  signAt: (longitude) => t.signs[signOf(longitude)],
  houseAt: (longitude) => houseIn(longitude, f.chart.cusps),
});
