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

  it("places the Moon on each day at noon", () => {
    const days = moonByDay(utc("2027-01-01"), utc("2027-01-08"));
    expect(days).toHaveLength(7);
    expect(days[0].longitude).toBeCloseTo(longitudeAt("moon", new Date("2027-01-01T12:00:00Z")), 5);
  });
});
