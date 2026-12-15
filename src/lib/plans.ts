/** From October on (month index 9), most of the current year is behind, so a new plan looks at the next one. */
const NEXT_YEAR_FROM_MONTH = 9;

/** The year a new person's first plan covers: this year until September, the next one from October. */
export function nextPlanYear(today: Date) {
  return today.getFullYear() + (today.getMonth() >= NEXT_YEAR_FROM_MONTH ? 1 : 0);
}

/** The year offered first when a person plans another: the one after their last plan, else the first one left. */
export function suggestedPlanYear(open: number[], planYears: number[]) {
  return open.find((y) => y > Math.max(...planYears)) ?? open[0];
}

/** The years a person born on `birthDate` (yyyy-mm-dd) can plan: from last year to five years ahead, never before their birth. */
export function plannableYears(today: Date, birthDate: string) {
  return Array.from({ length: 7 }, (_, i) => today.getFullYear() - 1 + i).filter((y) => y >= Number(birthDate.slice(0, 4)));
}

/** Transits shown as the key ones of a year, summarized in the year reading and written in the first batch. */
export const KEY_TRANSITS = 10;

/** The planned year a person's Year and Calendar areas open on: this year when planned, else the next one, else the latest. */
export function defaultPlanYear(planYears: number[], thisYear: number) {
  return planYears.find((y) => y >= thisYear) ?? planYears.at(-1);
}
