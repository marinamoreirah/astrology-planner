/** A birth place. From milestone 1 it comes from the offline GeoNames extract. */
export type City = { name: string; region: string; country: string; lat: number; lon: number; tz: string };

export type TimePrecision = "exact" | "approximate" | "unknown";
export const TIME_PRECISIONS = ["exact", "approximate", "unknown"] as const satisfies readonly TimePrecision[];

export type HouseSystem = "placidus" | "wholeSign";

/** Someone whose chart and yearly plans the app keeps. Stored in the local database from milestone 1. */
export type Person = {
  id: string;
  name: string;
  birthDate: string; // ISO yyyy-mm-dd, civil date at the birth place
  birthTime: string; // HH:mm, local time at the birth place
  timePrecision: TimePrecision;
  city: City;
  houseSystem: HouseSystem;
  /** What the person wants from the year, in their own words. Feeds the interpretation. */
  goals: string;
  /** Years with a plan. */
  planYears: number[];
};
