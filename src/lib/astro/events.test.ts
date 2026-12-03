import { describe, expect, it } from "vitest";
import { MakeTime } from "astronomy-engine";
import { eclipticLongitude } from "./ephemeris";
import { lunations } from "./lunations";
import { arc, longitudeAt, speedAt } from "./search";
import { ingresses, stations } from "./sky";
import { transits } from "./transits";

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const daysBetween = (a: Date, b: Date) => Math.abs(a.getTime() - b.getTime()) / 86_400_000;

describe("lunations and eclipses", () => {
  const year = lunations(utc("2027-01-01"), utc("2028-01-01"));

  it("finds about 49 quarter phases in a year, in order", () => {
    expect(year.length).toBeGreaterThanOrEqual(48);
    expect(year.length).toBeLessThanOrEqual(50);
    year.slice(1).forEach((l, i) => expect(l.date.getTime()).toBeGreaterThan(year[i].date.getTime()));
  });

  it("puts the Moon opposite the Sun at every full Moon and on it at every new Moon", () => {
    for (const l of year.filter((x) => x.kind === "full" || x.kind === "new")) {
      const separation = Math.abs(arc(l.longitude, eclipticLongitude("sun", MakeTime(l.date))));
      expect(separation).toBeCloseTo(l.kind === "full" ? 180 : 0, 1);
    }
  });

  // NASA eclipse tables: annular solar eclipse on 2027-02-06, total solar eclipse on 2027-08-02 (peak about 10:07 UT)
  it("matches the 2027 solar eclipses published by NASA", () => {
    const solar = year.filter((l) => l.eclipse?.startsWith("solar"));
    expect(solar.map((l) => [l.date.toISOString().slice(0, 10), l.eclipse])).toEqual([
      ["2027-02-06", "solar-annular"],
      ["2027-08-02", "solar-total"],
    ]);
    const total = solar[1].date;
    expect(Math.abs(total.getTime() - Date.parse("2027-08-02T10:07:00Z")) / 60_000).toBeLessThan(15);
  });

  it("attaches lunar eclipses only to full Moons", () => {
    const lunar = year.filter((l) => l.eclipse?.startsWith("lunar"));
    expect(lunar.length).toBeGreaterThan(0);
    lunar.forEach((l) => expect(l.kind).toBe("full"));
  });
});

describe("ingresses", () => {
  const list = ingresses(utc("2025-01-01"), utc("2026-06-01"));
  const find = (body: string, sign: string) => list.filter((i) => i.body === body && i.sign === sign);

  // Published ephemerides: Neptune entered Aries on 2025-03-30; Saturn on 2025-05-24/25, back into Pisces
  // on 2025-09-01 while retrograde, and into Aries for good on 2026-02-13/14
  it("matches the Neptune and Saturn ingresses into Aries", () => {
    expect(daysBetween(find("neptune", "aries")[0].date, utc("2025-03-30"))).toBeLessThan(1);
    const saturn = find("saturn", "aries");
    expect(saturn).toHaveLength(2);
    expect(daysBetween(saturn[0].date, utc("2025-05-25"))).toBeLessThan(1);
    expect(daysBetween(saturn[1].date, utc("2026-02-14"))).toBeLessThan(1);
    const back = find("saturn", "pisces")[0];
    expect(back.retrograde).toBe(true);
    expect(daysBetween(back.date, utc("2025-09-01"))).toBeLessThan(1.5);
  });

  it("places each ingress on the sign boundary", () => {
    for (const i of list) expect(Math.abs(arc(longitudeAt(i.body, i.date), Math.round(longitudeAt(i.body, i.date) / 30) * 30))).toBeLessThan(0.01);
  });
});

describe("stations", () => {
  const list = stations(utc("2027-01-01"), utc("2028-01-01"));

  it("finds the planet standing still at every station", () => {
    for (const s of list) expect(Math.abs(speedAt(s.body, s.date))).toBeLessThan(0.002);
  });

  it("alternates retrograde and direct for each planet", () => {
    for (const body of ["mercury", "saturn"] as const) {
      const kinds = list.filter((s) => s.body === body).map((s) => s.kind);
      kinds.slice(1).forEach((k, i) => expect(k).not.toBe(kinds[i]));
    }
  });

  it("finds three Mercury retrogrades in 2027", () => {
    expect(list.filter((s) => s.body === "mercury" && s.kind === "retrograde")).toHaveLength(3);
  });
});

describe("transits", () => {
  it("groups the three passes of a retrograde loop into one cycle", () => {
    // A degree inside Saturn's 2027 retrograde loop is crossed forward, backward and forward again
    const [retro, direct] = stations(utc("2027-01-01"), utc("2028-01-01")).filter((s) => s.body === "saturn");
    const middle = retro.longitude + arc(direct.longitude, retro.longitude) / 2;
    const cycles = transits([{ id: "sun", longitude: middle }], utc("2026-01-01"), utc("2029-01-01")).filter(
      (c) => c.transiting === "saturn" && c.aspect === "conjunction",
    );
    expect(cycles).toHaveLength(1);
    expect(cycles[0].exact).toHaveLength(3);
  });

  it("times every exact hit to the aspect angle", () => {
    const natal = [{ id: "moon" as const, longitude: 100 }];
    const cycles = transits(natal, utc("2027-01-01"), utc("2028-01-01"));
    expect(cycles.length).toBeGreaterThan(0);
    const angle = { conjunction: 0, sextile: 60, square: 90, trine: 120, opposition: 180, quincunx: 150 };
    for (const c of cycles) {
      for (const d of c.exact) expect(Math.abs(Math.abs(arc(longitudeAt(c.transiting, d), 100)) - angle[c.aspect])).toBeLessThan(0.01);
      expect(c.start.getTime()).toBeLessThanOrEqual(c.end.getTime());
    }
  });
});
