import { describe, expect, it } from "vitest";
import { contacts, moonByDay } from "./contacts";
import { arc, longitudeAt } from "./search";

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const natal = [
  { id: "sun" as const, longitude: 100 },
  { id: "pluto" as const, longitude: 200 },
];

describe("contacts", () => {
  const year = contacts(natal, utc("2027-01-01"), utc("2028-01-01"));

  it("finds the Moon on a natal point about once a month", () => {
    const conjunctions = year.filter((c) => c.transiting === "moon" && c.aspect === "conjunction" && c.natal === "sun");
    expect(conjunctions.length).toBeGreaterThanOrEqual(12);
    expect(conjunctions.length).toBeLessThanOrEqual(14);
    for (const c of conjunctions) expect(Math.abs(arc(longitudeAt("moon", c.date), 100))).toBeLessThan(0.01);
  });

  it("leaves out slow natal planets unless asked", () => {
    expect(year.some((c) => c.natal === "pluto")).toBe(false);
    expect(contacts(natal, utc("2027-01-01"), utc("2027-03-01"), ["pluto"]).some((c) => c.natal === "pluto")).toBe(true);
  });

  it("comes back in time order", () => {
    year.slice(1).forEach((c, i) => expect(c.date.getTime()).toBeGreaterThanOrEqual(year[i].date.getTime()));
  });

  it("places the Moon at local noon of each civil date", () => {
    const days = moonByDay(2027, "America/Recife");
    expect(days).toHaveLength(365);
    // Noon in Recife (UTC-3) is 15:00 UTC, and the label is the local date, not the UTC one
    expect(days[0]).toEqual({ date: "2027-01-01", longitude: longitudeAt("moon", new Date("2027-01-01T15:00:00Z")) });
    expect(days.at(-1)?.date).toBe("2027-12-31");
  });
});
