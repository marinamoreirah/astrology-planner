/** The year a new person's first plan covers. */
export const DEFAULT_PLAN_YEAR = 2027;

/** Transits shown as the key ones of a year, summarized in the year reading and written in the first batch. */
export const KEY_TRANSITS = 10;

/** The planned year a person's Year and Calendar areas open on: this year when planned, else the next one, else the latest. */
export function defaultPlanYear(planYears: number[], thisYear: number) {
  return planYears.find((y) => y >= thisYear) ?? planYears.at(-1);
}
