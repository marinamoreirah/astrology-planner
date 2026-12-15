import { describe, expect, it } from "vitest";
import { defaultPlanYear, nextPlanYear, plannableYears, suggestedPlanYear } from "./plans";

describe("the year a person's areas open on", () => {
  it("is this year, else the next planned one, else the latest", () => {
    expect(defaultPlanYear([2026, 2027], 2027)).toBe(2027);
    expect(defaultPlanYear([2027, 2028], 2026)).toBe(2027);
    expect(defaultPlanYear([2025, 2026], 2027)).toBe(2026);
    expect(defaultPlanYear([], 2027)).toBeUndefined();
  });
});

describe("the year a new plan covers", () => {
  it("is this year until September and the next one from October", () => {
    expect(nextPlanYear(new Date(2027, 0, 1))).toBe(2027);
    expect(nextPlanYear(new Date(2027, 8, 30))).toBe(2027);
    expect(nextPlanYear(new Date(2027, 9, 1))).toBe(2028);
    expect(nextPlanYear(new Date(2026, 11, 15))).toBe(2027);
  });

  it("lets a person plan from last year to five years ahead", () => {
    expect(plannableYears(new Date(2027, 5, 1), "1992-10-05")).toEqual([2026, 2027, 2028, 2029, 2030, 2031, 2032]);
  });

  it("never offers a year before the birth", () => {
    expect(plannableYears(new Date(2027, 5, 1), "2027-03-10")).toEqual([2027, 2028, 2029, 2030, 2031, 2032]);
  });

  it("offers first the year after the last plan, else the first one left", () => {
    expect(suggestedPlanYear([2026, 2028, 2029], [2027])).toBe(2028);
    expect(suggestedPlanYear([2026, 2027], [2028])).toBe(2026);
    expect(suggestedPlanYear([2026, 2027], [])).toBe(2026);
  });
});
