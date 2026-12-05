import { describe, expect, it } from "vitest";
import type { LunationEvent } from "@/lib/astro/lunations";
import type { Station } from "@/lib/astro/sky";
import { longitudeAt } from "@/lib/astro/search";
import { transits, type TransitCycle } from "@/lib/astro/transits";
import { linkCycles } from "./cycles";
import { intensity, scoreLunation, scoreTransit, type ScoreContext } from "./scoring";

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

const cycle = (over: Partial<TransitCycle>): TransitCycle => ({
  id: "x",
  transiting: "saturn",
  aspect: "conjunction",
  natal: "sun",
  target: 100,
  closest: 0,
  start: utc("2027-01-01"),
  end: utc("2027-03-01"),
  exact: [utc("2027-02-01")],
  ...over,
});
const ctx: ScoreContext = { natal: [], stations: [] };
const score = (over: Partial<TransitCycle>, c: Partial<ScoreContext> = {}) => scoreTransit(cycle(over), { ...ctx, ...c });

describe("scoring transits", () => {
  it("ranks slower transiting planets higher", () => {
    expect(score({ transiting: "pluto" })).toBeGreaterThan(score({ transiting: "saturn" }));
    expect(score({ transiting: "saturn" })).toBeGreaterThan(score({ transiting: "jupiter" }));
    expect(score({ transiting: "jupiter" })).toBeGreaterThan(score({ transiting: "mars" }));
  });

  it("ranks personal natal points above generational ones", () => {
    expect(score({ natal: "sun" })).toBe(score({ natal: "asc" }));
    expect(score({ natal: "sun" })).toBeGreaterThan(score({ natal: "venus" }));
    expect(score({ natal: "venus" })).toBeGreaterThan(score({ natal: "pluto" }));
  });

  it("weighs the ruler of the Ascendant like an angle", () => {
    expect(score({ natal: "jupiter" }, { ascRuler: "jupiter" })).toBe(score({ natal: "asc" }));
  });

  it("follows Brady's aspect order: conjunction = opposition > square = trine > sextile", () => {
    expect(score({ aspect: "opposition" })).toBe(score({ aspect: "conjunction" }));
    expect(score({ aspect: "trine" })).toBe(score({ aspect: "square" }));
    expect(score({ aspect: "square" })).toBeLessThan(score({ aspect: "conjunction" }));
    expect(score({ aspect: "sextile" })).toBeLessThan(score({ aspect: "trine" }));
  });

  it("halves a transit that stops halfway to exact", () => {
    expect(score({ closest: 1, exact: [] })).toBeCloseTo(score({}) / 2);
  });

  it("strengthens three passes, a station on the degree and the lord of the year", () => {
    const three = [utc("2027-01-10"), utc("2027-02-01"), utc("2027-02-20")];
    expect(score({ exact: three })).toBeCloseTo(score({}) * 1.4);
    const station: Station = { body: "saturn", date: utc("2027-02-10"), kind: "retrograde", longitude: 100.5 };
    expect(score({}, { stations: [station] })).toBeCloseTo(score({}) * 1.5);
    expect(score({}, { periods: [{ lord: "sun", angular: [], from: utc("2026-10-05") }] })).toBeCloseTo(score({}) * 1.5);
  });

  it("counts a period's lord and solar return only for transits that perfect within it", () => {
    // The Sun rules until the birthday on October 5, with Mars on the angles of that solar return
    const periods = [
      { lord: "sun" as const, angular: ["mars" as const], from: utc("2026-10-05"), until: utc("2027-10-05") },
      { lord: "mercury" as const, angular: [], from: utc("2027-10-05") },
    ];
    expect(score({}, { periods })).toBeCloseTo(score({}) * 1.5);
    expect(score({ natal: "mercury" }, { periods })).toBeCloseTo(score({ natal: "mercury" }));
    expect(score({ natal: "mercury", exact: [utc("2027-11-01")] }, { periods })).toBeCloseTo(score({ natal: "mercury" }) * 1.5);
    expect(score({ natal: "mars" }, { periods })).toBeCloseTo(score({ natal: "mars" }) * 1.3);
    expect(score({ natal: "mars", exact: [utc("2027-11-01")] }, { periods })).toBeCloseTo(score({ natal: "mars" }));
  });

  it("halves points placed by an uncertain birth time", () => {
    expect(score({ natal: "moon" }, { uncertain: ["moon"] })).toBeCloseTo(score({ natal: "moon" }) / 2);
  });

  it("caps the bonuses so emphasis alone cannot dominate", () => {
    const station: Station = { body: "saturn", date: utc("2027-02-10"), kind: "retrograde", longitude: 100 };
    const all = score({ exact: [utc("2027-01-10"), utc("2027-02-01"), utc("2027-02-20")] }, { stations: [station], periods: [{ lord: "saturn", angular: [], from: utc("2026-10-05") }], emphasized: ["sun"] });
    expect(all).toBeCloseTo(score({}) * 2.5);
  });
});

describe("scoring lunations", () => {
  const natal: ScoreContext = { natal: [{ id: "sun", longitude: 100 }, { id: "pluto", longitude: 200 }], stations: [] };
  const moon = (longitude: number, eclipse?: LunationEvent["eclipse"]): LunationEvent => ({ date: utc("2027-08-02"), kind: "new", longitude, eclipse });

  it("counts eclipses on the luminaries with a wider orb than plain lunations", () => {
    expect(scoreLunation(moon(104, "solar-total"), natal)?.natal).toBe("sun");
    expect(scoreLunation(moon(104), natal)).toBeNull();
    expect(scoreLunation(moon(101, "solar-total"), natal)!.score).toBeGreaterThan(scoreLunation(moon(101), natal)!.score);
  });

  it("scores an exact eclipse on a natal point like an exact Saturn conjunction, with the year's bonuses", () => {
    expect(scoreLunation(moon(100, "solar-total"), natal)!.score).toBe(score({ transiting: "saturn", natal: "sun" }));
    const year = { periods: [{ from: utc("2027-01-01"), lord: "sun" as const, angular: [] }] };
    expect(scoreLunation(moon(100, "solar-total"), { ...natal, ...year })!.score).toBe(score({ transiting: "saturn", natal: "sun" }, year));
  });

  it("ignores lunations that touch nothing", () => {
    expect(scoreLunation(moon(150), natal)).toBeNull();
  });
});

describe("intensity", () => {
  it("maps scores to 1–5 relative to the strongest event", () => {
    expect(intensity(100, 100)).toBe(5);
    expect(intensity(50, 100)).toBe(3);
    expect(intensity(1, 100)).toBe(1);
  });
});

describe("cycle links", () => {
  it("links a Saturn square to the conjunction that opened the cycle about seven years before", () => {
    // The waxing square: Saturn is 90° past a natal point it crossed about seven years earlier
    const longitude = (longitudeAt("saturn", utc("2027-06-01")) + 270) % 360;
    const natal = [{ id: "venus" as const, longitude }];
    const cycles = transits(natal, utc("2027-01-01"), utc("2028-06-01")).filter((c) => c.transiting === "saturn" && c.aspect === "square");
    expect(cycles.length).toBeGreaterThan(0);
    const links = linkCycles(cycles, [], natal, utc("1990-01-01")).get(cycles[0].id)!;
    const opening = links.find((l) => l.kind === "opening")!;
    const years = (cycles[0].start.getTime() - opening.date.getTime()) / (365.25 * 86_400_000);
    expect(years).toBeGreaterThan(5);
    expect(years).toBeLessThan(9);
  });

  it("links eclipses on the axis and New or Full Moons on the degree", () => {
    const c = cycle({ target: 100 });
    const lunations: LunationEvent[] = [
      { date: utc("2026-08-12"), kind: "new", longitude: 282, eclipse: "solar-total" }, // opposite side of the axis
      { date: utc("2027-02-10"), kind: "full", longitude: 101 },
      { date: utc("2027-02-17"), kind: "lastQuarter", longitude: 100 },
      { date: utc("2027-06-10"), kind: "new", longitude: 100 }, // after the transit ended
    ];
    const links = linkCycles([c], lunations, [], utc("1990-01-01")).get("x")!;
    expect(links.map((l) => l.kind)).toEqual(["eclipse", "lunation"]);
  });
});
