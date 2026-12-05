import { describe, expect, it } from "vitest";
import { MakeTime } from "astronomy-engine";
import { eclipticLongitude } from "@/lib/astro/ephemeris";
import { profection, progressedAspects, solarReturn } from "@/lib/astro/techniques";
import { getDictionary } from "@/i18n/dictionaries";
import { RECIFE, storedPerson } from "@/test/fixtures";
import { planYear } from "./dates";
import { planView } from "./plan-view";
import { yearForecast } from "./year";

describe("techniques", () => {
  it("moves the profection one sign per year from the Ascendant", () => {
    const birth = new Date("1990-01-15T12:00:00Z");
    // Ascendant in Aries (10°): age 0 is the 1st house in Aries, age 13 the 2nd house in Taurus
    expect(profection(birth, 10, new Date("1990-06-01T00:00:00Z"))).toMatchObject({ house: 1, sign: "aries", lord: "mars" });
    expect(profection(birth, 10, new Date("2003-06-01T00:00:00Z"))).toMatchObject({ house: 2, sign: "taurus", lord: "venus" });
  });

  it("finds the solar return when the Sun is back on its natal degree, near the birthday", () => {
    const natalSun = 192.15;
    const sr = solarReturn(natalSun, new Date("2027-10-05T03:20:00Z"), RECIFE.lat, RECIFE.lon, "placidus")!;
    expect(sr.date.toISOString().slice(5, 10)).toMatch(/^10-0[456]$/);
    expect(eclipticLongitude("sun", MakeTime(sr.date))).toBeCloseTo(natalSun, 2);
  });

  it("finds progressed aspects within one degree", () => {
    const birth = new Date("1992-10-05T03:20:00Z");
    for (const p of progressedAspects(birth, [{ id: "sun", longitude: 192 }, { id: "moon", longitude: 299 }], new Date("2027-07-01T00:00:00Z"))) {
      expect(p.orb).toBeLessThanOrEqual(1);
    }
  });
});

describe("year forecast", () => {
  const f = yearForecast(storedPerson(), 2027);

  it("keeps the transits active in the year, including those exact only the next year, strongest first", () => {
    expect(f.transits.length).toBeGreaterThan(0);
    const year = planYear(2027, RECIFE.tz);
    f.transits.forEach((s) => expect(s.cycle.start < year.end && s.cycle.end >= year.start).toBe(true));
    expect(f.transits.some((s) => s.cycle.exact.every((d) => d.getUTCFullYear() === 2028))).toBe(true);
    f.transits.slice(1).forEach((s, i) => expect(s.score).toBeLessThanOrEqual(f.transits[i].score));
    expect(f.transits[0].intensity).toBe(5);
  });

  it("finds fast contacts to personal points, and skips the points the birth time leaves uncertain", () => {
    expect(f.contacts.some((c) => c.natal === "asc")).toBe(true);
    expect(yearForecast(storedPerson({ timePrecision: "approximate" }), 2027).contacts.some((c) => c.natal === "asc" || c.natal === "mc")).toBe(false);
    expect(yearForecast(storedPerson({ timePrecision: "unknown", birthTime: "" }), 2027).contacts.some((c) => c.natal === "moon")).toBe(false);
  });

  it("casts the year's background techniques when the birth time is known", () => {
    // Born on October 5: house 11 (Venus) until the birthday, then house 12 (Mercury)
    // Each part of the year has the solar return cast on the birthday that opens it
    expect(f.periods.map((p) => [p.profection.house, p.profection.lord, p.solarReturn?.date.getUTCFullYear()])).toEqual([
      [11, "venus", 2026],
      [12, "mercury", 2027],
    ]);
    expect(f.periods[1].from.toISOString().slice(0, 10)).toBe("2027-10-05");
  });

  it("leaves out the profection and the solar return without a birth time", () => {
    const unknown = yearForecast(storedPerson({ timePrecision: "unknown", birthTime: "" }), 2027);
    expect(unknown.periods).toEqual([]);
    expect(unknown.transits.some((s) => s.cycle.natal === "asc")).toBe(false);
  });
});

describe("plan view", () => {
  const view = planView(yearForecast(storedPerson(), 2027), RECIFE.tz, getDictionary("pt-BR"));

  it("puts every exact transit of the year on its day in the calendar", () => {
    const byDate = new Map(view.calendar.days.map((d) => [d.date, d]));
    for (const r of view.calendar.transits) {
      for (const date of r.exact.filter((d) => d.startsWith("2027"))) expect(byDate.get(date)?.transitIds).toContain(r.id);
    }
  });

  it("titles each transit from its facts and leaves the readings for the LLM", () => {
    expect(view.keyTransits[0].title).toMatch(/^Saturno em /);
    expect(view.keyTransits[0].summary).toBe("");
    expect(view.summary.keyDates.some((k) => k.label === "Começa o ano de casa 12, regido por Mercúrio")).toBe(true);
    // Until a period's theme is written, its portal names the house and the lord
    expect(view.periods).toMatchObject([
      { house: 11, from: "2026-10-05", until: "2027-10-04", theme: "Ano de casa 11, regido por Vênus" },
      { house: 12, from: "2027-10-05", theme: "Ano de casa 12, regido por Mercúrio" },
    ]);
  });

  it("puts the day's fast contacts apart from its events, marking the lord of the year", () => {
    const may2 = view.calendar.days.find((d) => d.date === "2027-05-02");
    expect(may2?.contacts?.some((c) => c.label === "Sol em oposição com a sua Vênus" && c.lord)).toBe(true);
  });

  it("lists for each month the key transits within orb during it, strongest first", () => {
    const { monthTransits } = view.calendar;
    expect(Object.keys(monthTransits)).toHaveLength(12);
    for (let m = 1; m <= 12; m++) {
      const from = `2027-${String(m).padStart(2, "0")}-01`;
      const until = `2027-${String(m).padStart(2, "0")}-31`;
      const active = view.keyTransits.filter((r) => r.start <= until && r.end >= from).map((r) => r.id);
      expect(monthTransits[m]).toEqual(active);
    }
    expect(monthTransits[8]).toContain("saturn-square-asc-2027-05-06");
    expect(monthTransits[1]).not.toContain("saturn-square-asc-2027-05-06");
  });

  it("marks the 2027 eclipses on the year timeline", () => {
    expect(view.calendar.eclipses.filter((e) => e.kind === "solar").map((e) => e.date)).toEqual(["2027-02-06", "2027-08-02"]);
  });
});

describe("plan view with stored readings", () => {
  const f = yearForecast(storedPerson(), 2027);
  const transit = { summary: "Resumo.", positives: ["Bom."], negatives: ["Ruim."], attention: ["Atenção."], opportunities: ["Chance."] };
  const period = { theme: "Tema", body: "Corpo.", focus: ["Focar."], avoid: ["Evitar."] };
  const view = planView(f, RECIFE.tz, getDictionary("pt-BR"), {
    transit: (id) => (id === f.transits[0].cycle.id ? transit : null),
    year: () => period,
    month: (m) =>
      m === 2
        ? period
        : m === 8
        ? {
            ...period,
            days: [
              { date: "2027-08-02", text: "Usar o eclipse para revisar planos." },
              { date: "2027-09-01", text: "Fora do mês, não aparece." },
            ],
          }
        : null,
    period: (i) => (i === 1 ? { theme: "Recolhimento" } : null),
    week: (start) => (start === "2027-08-01" ? { ...period, days: [{ date: "2027-08-03", text: "Conversar com calma." }] } : null),
    day: (date) => (date === "2027-08-03" ? { summary: "Um dia de conversas." } : null),
  });

  it("fills the cards and summaries that have a reading and leaves the rest as facts", () => {
    expect(view.keyTransits[0]).toMatchObject(transit);
    expect(view.keyTransits[1].summary).toBe("");
    expect(view.summary).toMatchObject({ theme: "Tema", body: "Corpo.", focus: ["Focar."] });
    expect(Object.keys(view.calendar.monthSummaries!)).toEqual(["2", "8"]);
    expect(view.calendar.monthSummaries![8].title).toBe("Agosto 2027");
    expect(view.periods.map((p) => p.theme)).toEqual(["Ano de casa 11, regido por Vênus", "Recolhimento"]);
  });

  it("picks a month's key dates by weight, eclipses first, then lists them by date", () => {
    // February has five exact transits and two eclipses: the eclipses and the two strongest transits stay
    const feb = view.calendar.monthSummaries![2].keyDates;
    expect(feb.map((k) => [k.date, k.nature])).toEqual([
      ["2027-02-06", "eclipse"],
      ["2027-02-20", "eclipse"],
      ["2027-02-20", expect.not.stringMatching("eclipse")],
      ["2027-02-20", expect.not.stringMatching("eclipse")],
    ]);
    expect(view.calendar.monthSummaries![8].keyDates.filter((k) => k.nature === "eclipse").map((k) => k.date)).toEqual(["2027-08-02", "2027-08-17"]);
  });

  it("puts each dated piece of advice on its day, and only days inside its period", () => {
    const byDate = new Map(view.calendar.days.map((d) => [d.date, d]));
    expect(byDate.get("2027-08-02")?.advice).toEqual(["Usar o eclipse para revisar planos."]);
    expect(byDate.get("2027-08-03")).toMatchObject({ summary: "Um dia de conversas.", advice: ["Conversar com calma."] });
    expect(byDate.get("2027-09-01")?.advice).toBeUndefined();
    expect(Object.keys(view.calendar.weekSummaries!)).toEqual(["2027-08-01"]);
  });
});

