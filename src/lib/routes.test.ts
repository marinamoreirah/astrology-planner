import { describe, expect, it } from "vitest";
import { readCalendarParams, stepDay, transitDay } from "./routes";

describe("calendar URL", () => {
  const read = (q: string) => readCalendarParams(new URLSearchParams(q), 2027, "2027-03-01");

  it("reads the zoom and day", () => {
    expect(read("view=day&day=2027-08-02")).toEqual({ view: "day", day: "2027-08-02" });
  });

  it("falls back to the month view and the given day for anything it cannot use", () => {
    expect(read("")).toEqual({ view: "month", day: "2027-03-01" });
    expect(read("view=decade&day=2027-02-31")).toEqual({ view: "month", day: "2027-03-01" });
    expect(read("view=week&day=2028-01-02")).toEqual({ view: "week", day: "2027-03-01" });
  });
});

describe("calendar arrows", () => {
  it("move by the zoom's own step, across months and years", () => {
    expect(stepDay("day", "2027-12-31", 1)).toBe("2028-01-01");
    expect(stepDay("week", "2027-03-10", -1)).toBe("2027-03-03");
    expect(stepDay("month", "2027-01-31", 1)).toBe("2027-02-28");
    expect(stepDay("month", "2027-01-15", -1)).toBe("2026-12-15");
    expect(stepDay("year", "2028-02-29", -1)).toBe("2027-02-28");
  });
});

describe("the day a transit opens in the calendar", () => {
  it("is its first exact day in the year, else its start kept inside the year", () => {
    expect(transitDay({ start: "2026-09-01", exact: ["2026-10-02", "2027-02-11"] }, 2027)).toBe("2027-02-11");
    expect(transitDay({ start: "2027-06-01", exact: ["2028-04-06"] }, 2027)).toBe("2027-06-01");
    expect(transitDay({ start: "2026-12-01", exact: ["2028-01-10"] }, 2027)).toBe("2027-01-01");
  });
});
