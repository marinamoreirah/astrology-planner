import { describe, expect, it } from "vitest";
import type { TransitCycle } from "@/lib/astro/transits";
import { transitRefs } from "./transit-refs";

const cycle = (id: string, start: string, end: string) =>
  ({ id, start: new Date(`${start}T00:00:00Z`), end: new Date(`${end}T00:00:00Z`) }) as TransitCycle;

describe("transit reading references", () => {
  const pluto = cycle("pluto-opposition-mc-2024-03-23", "2024-03-23", "2029-01-04");
  const saturn = cycle("saturn-trine-sun-2027-06-12", "2027-06-12", "2027-12-01");

  it("finds a reading stored under the id a shorter search gave the same cycle", () => {
    const ref = transitRefs([pluto, saturn], ["pluto-opposition-mc-2025-01-22", "saturn-trine-sun-2027-06-12"]);
    expect(ref(pluto.id)).toBe("pluto-opposition-mc-2025-01-22");
    expect(ref(saturn.id)).toBe(saturn.id);
  });

  it("prefers the cycle's own id, and never takes another cycle's reading", () => {
    expect(transitRefs([pluto], [pluto.id, "pluto-opposition-mc-2025-01-22"])(pluto.id)).toBe(pluto.id);
    expect(transitRefs([pluto], ["pluto-opposition-mc-2031-01-01", "pluto-square-mc-2025-01-22"])(pluto.id)).toBe(pluto.id);
  });
});
