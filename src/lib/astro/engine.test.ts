import { describe, expect, it } from "vitest";
import { MakeTime, SearchMoonPhase, Seasons, SiderealTime, e_tilt } from "astronomy-engine";
import { aspectBetween, aspectsAmong } from "./aspects";
import { eclipticLongitude, meanNorthNode, positions } from "./ephemeris";
import { houseOf, houses } from "./houses";
import { natalChart } from "./natal";
import { birthInstant } from "./time";

const arc = (a: number, b: number) => Math.abs(((b - a + 540) % 360) - 180);
const SAO_PAULO = { name: "São Paulo", region: "SP", country: "BR", lat: -23.55, lon: -46.63, tz: "America/Sao_Paulo" };

describe("birthInstant", () => {
  it("applies the standard Brazilian offset in winter", () => {
    expect(birthInstant("1990-08-06", "14:35", "exact", "America/Sao_Paulo").toISOString()).toBe("1990-08-06T17:35:00.000Z");
  });
  it("applies historical daylight saving time (São Paulo, summer 1999)", () => {
    expect(birthInstant("1999-12-25", "12:00", "exact", "America/Sao_Paulo").toISOString()).toBe("1999-12-25T14:00:00.000Z");
  });
  it("uses local noon when the birth time is unknown", () => {
    expect(birthInstant("1990-08-06", "", "unknown", "America/Sao_Paulo").toISOString()).toBe("1990-08-06T15:00:00.000Z");
  });
});

describe("ephemeris", () => {
  it("puts the Sun at 0° Aries at the March equinox and 90° at the June solstice (ecliptic of date)", () => {
    const s = Seasons(2027);
    expect(arc(eclipticLongitude("sun", s.mar_equinox), 0)).toBeLessThan(0.01);
    expect(arc(eclipticLongitude("sun", s.jun_solstice), 90)).toBeLessThan(0.01);
  });

  it("matches Meeus' independent solar formula within 0.01°", () => {
    for (const iso of ["1950-03-01T00:00:00Z", "1990-08-06T17:35:00Z", "2027-08-02T10:00:00Z"]) {
      const time = MakeTime(new Date(iso));
      expect(arc(eclipticLongitude("sun", time), meeusSun(time.tt))).toBeLessThan(0.01);
    }
  });

  it("puts the Moon opposite the Sun at a full Moon", () => {
    const full = SearchMoonPhase(180, MakeTime(new Date("2027-08-10T00:00:00Z")), 40)!;
    expect(arc(eclipticLongitude("moon", full), eclipticLongitude("sun", full))).toBeGreaterThan(179.99);
  });

  it("reports plausible daily motions and a retrograding mean node", () => {
    const byId = Object.fromEntries(positions(new Date("2027-01-01T00:00:00Z")).map((p) => [p.id, p]));
    expect(byId.sun.speed).toBeGreaterThan(0.95);
    expect(byId.sun.speed).toBeLessThan(1.03);
    expect(byId.moon.speed).toBeGreaterThan(11.7);
    expect(byId.moon.speed).toBeLessThan(15.5);
    expect(byId.northNode.speed).toBeLessThan(0);
  });

  it("computes the mean node near its known J2000 value (125.04°)", () => {
    expect(arc(meanNorthNode(MakeTime(new Date("2000-01-01T12:00:00Z"))), 125.04)).toBeLessThan(0.01);
  });
});

describe("houses", () => {
  const date = new Date("1990-08-06T17:35:00Z");

  it("keeps the angles opposite each other and the cusps in zodiac order", () => {
    const h = houses(date, SAO_PAULO.lat, SAO_PAULO.lon, "placidus");
    expect(h.system).toBe("placidus");
    expect(h.cusps[0]).toBe(h.asc);
    expect(h.cusps[9]).toBe(h.mc);
    expect(arc(h.cusps[0], h.cusps[6])).toBeCloseTo(180, 6);
    expect(arc(h.cusps[3], h.cusps[9])).toBeCloseTo(180, 6);
    for (let i = 0; i < 12; i++) {
      const span = (h.cusps[(i + 1) % 12] - h.cusps[i] + 360) % 360;
      expect(span).toBeGreaterThan(0);
      expect(span).toBeLessThan(90);
    }
  });

  it("matches the analytic Placidus cusps at the equator, where the semi-arcs are all 90°", () => {
    const h = houses(date, 0, 0, "placidus");
    const time = MakeTime(date);
    const ramc = SiderealTime(time) * 15;
    const eps = (e_tilt(time).tobl * Math.PI) / 180;
    const fromRA = (ra: number) => ((Math.atan2(Math.sin((ra * Math.PI) / 180), Math.cos((ra * Math.PI) / 180) * Math.cos(eps)) * 180) / Math.PI + 360) % 360;
    expect(arc(h.cusps[10], fromRA(ramc + 30))).toBeLessThan(1e-6);
    expect(arc(h.cusps[11], fromRA(ramc + 60))).toBeLessThan(1e-6);
    expect(arc(h.mc, fromRA(ramc))).toBeLessThan(1e-6);
  });

  it("starts whole sign houses at the rising sign", () => {
    const h = houses(date, SAO_PAULO.lat, SAO_PAULO.lon, "wholeSign");
    expect(h.cusps[0]).toBe(Math.floor(h.asc / 30) * 30);
    expect(h.cusps[1] - h.cusps[0]).toBe(30);
  });

  it("falls back to whole sign where Placidus has no solution (70° N)", () => {
    expect(houses(new Date("2027-06-21T12:00:00Z"), 70, 20, "placidus").system).toBe("wholeSign");
  });

  it("finds the house that contains a longitude, across 0° Aries", () => {
    const cusps = [350, 20, 50, 80, 110, 140, 170, 200, 230, 260, 290, 320];
    expect(houseOf(355, cusps)).toBe(1);
    expect(houseOf(5, cusps)).toBe(1);
    expect(houseOf(20, cusps)).toBe(2);
    expect(houseOf(349, cusps)).toBe(12);
  });
});

describe("aspects", () => {
  it("finds the closest aspect within orb", () => {
    expect(aspectBetween({ id: "mars", longitude: 0 }, { id: "venus", longitude: 92 })).toMatchObject({ aspect: "square", orb: 2 });
    // across 0° Aries
    expect(aspectBetween({ id: "mars", longitude: 355 }, { id: "venus", longitude: 3 })).toMatchObject({ aspect: "conjunction", orb: 8 });
  });
  it("gives the Sun and the Moon a wider orb", () => {
    expect(aspectBetween({ id: "mars", longitude: 0 }, { id: "venus", longitude: 129 })).toBeNull();
    expect(aspectBetween({ id: "sun", longitude: 0 }, { id: "venus", longitude: 129 })).toMatchObject({ aspect: "trine", orb: 9 });
  });
  it("ignores separations far from any aspect and the ASC–MC pair", () => {
    expect(aspectBetween({ id: "mars", longitude: 0 }, { id: "venus", longitude: 45 })).toBeNull();
    expect(aspectsAmong([{ id: "asc", longitude: 0 }, { id: "mc", longitude: 270 }])).toEqual([]);
  });
});

describe("natalChart", () => {
  const person = { name: "Sam", birthDate: "1990-08-06", birthTime: "14:35", timePrecision: "exact" as const, city: SAO_PAULO, houseSystem: "placidus" as const };

  it("returns the bodies, the node and both angles, each body in a house", () => {
    const chart = natalChart(person);
    expect(chart.points.map((p) => p.id)).toEqual([
      "sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto", "northNode", "asc", "mc",
    ]);
    expect(chart.cusps).toHaveLength(12);
    for (const p of chart.points.filter((p) => p.id !== "asc" && p.id !== "mc")) expect(p.house).toBeGreaterThanOrEqual(1);
    expect(chart.aspects.map((a) => a.orb)).toEqual([...chart.aspects.map((a) => a.orb)].sort((x, y) => x - y));
  });

  it("leaves out houses and angles when the birth time is unknown", () => {
    const chart = natalChart({ ...person, timePrecision: "unknown" });
    expect(chart.cusps).toEqual([]);
    expect(chart.points.some((p) => p.id === "asc" || p.house)).toBe(false);
  });
});

/** Apparent solar longitude from Meeus, Astronomical Algorithms ch. 25 (low precision, about 0.01°). */
function meeusSun(daysSinceJ2000TT: number) {
  const T = daysSinceJ2000TT / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * (Math.PI / 180);
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  const omega = (125.04 - 1934.136 * T) * (Math.PI / 180);
  return (((L0 + C - 0.00569 - 0.00478 * Math.sin(omega)) % 360) + 360) % 360;
}
