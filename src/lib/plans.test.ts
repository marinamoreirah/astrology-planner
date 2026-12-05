import { describe, expect, it } from "vitest";
import { defaultPlanYear } from "./plans";

describe("the year a person's areas open on", () => {
  it("is this year, else the next planned one, else the latest", () => {
    expect(defaultPlanYear([2026, 2027], 2027)).toBe(2027);
    expect(defaultPlanYear([2027, 2028], 2026)).toBe(2027);
    expect(defaultPlanYear([2025, 2026], 2027)).toBe(2026);
    expect(defaultPlanYear([], 2027)).toBeUndefined();
  });
});
