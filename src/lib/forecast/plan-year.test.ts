import { describe, expect, it } from "vitest";
import { DateTime } from "luxon";
import { getDictionary } from "@/i18n/dictionaries";
import { natalChart } from "@/lib/astro/natal";
import { solarReturn } from "@/lib/astro/techniques";
import { factsBuilder } from "@/lib/brain/facts";
import { SAO_PAULO, storedPerson, TOKYO } from "@/test/fixtures";
import { planView } from "./plan-view";
import { yearForecast } from "./year";

/*
 * A plan covers its year on the person's own calendar. The Full Moon of 2028-12-31 at 16:48 UTC falls on 1 January 2029
 * in Tokyo, so it belongs to a Tokyo plan for 2029 and must stay out of one for 2028.
 */

const person = storedPerson({ city: TOKYO });
const FULL_MOON = "2028-12-31T16:48";
const civilYear = (d: Date) => DateTime.fromJSDate(d).setZone(TOKYO.tz).year;
const t = getDictionary("en");

describe("the plan's year, on the person's calendar", () => {
  const plan2028 = yearForecast(person, 2028);
  const plan2029 = yearForecast(person, 2029);

  it("keeps an event of 1 January in the time zone, even when it is still 31 December in UTC", () => {
    expect(plan2029.lunations.some((l) => l.date.toISOString().startsWith(FULL_MOON))).toBe(true);
    expect(plan2028.lunations.some((l) => l.date.toISOString().startsWith(FULL_MOON))).toBe(false);
  });

  it("holds only events of its own year", () => {
    for (const f of [plan2028, plan2029]) {
      for (const list of [f.lunations, f.stations, f.ingresses, f.contacts]) {
        expect(list.filter((e) => civilYear(e.date) !== f.year)).toEqual([]);
      }
    }
  });

  it("puts no day of another year on the calendar", () => {
    const { calendar } = planView(plan2028, TOKYO.tz, t);
    expect(calendar.days.filter((d) => !d.date.startsWith("2028-"))).toEqual([]);
    expect(planView(plan2029, TOKYO.tz, t).calendar.days.find((d) => d.date === "2029-01-01")?.lunation?.kind).toBe("full");
  });

  it("gives the 1 January Moon to the first week and day of 2029", () => {
    const facts = factsBuilder(plan2029, TOKYO.tz, t);
    expect(facts.week("2028-12-31").moons.map((m) => m.date)).toContain("2029-01-01");
    expect(facts.day("2029-01-01").moons.map((m) => m.date)).toEqual(["2029-01-01"]);
  });
});

describe("the year's background, whatever the birthday", () => {
  it("starts at the first profection in the year of the birth, with one period and its return on the birth itself", () => {
    const f = yearForecast(storedPerson({ birthDate: "2026-06-10", birthTime: "00:20" }), 2026);
    expect(f.periods.map((p) => [p.profection.house, p.profection.sign, p.until])).toEqual([[1, "aries", undefined]]);
    expect(f.periods[0].solarReturn?.date.toISOString().slice(0, 10)).toBe("2026-06-10");
  });

  // Born at 05:00 on 1 January in Tokyo: 20:00 on 31 December in UTC, so the birthday and the solar return sit on
  // either side of the UTC New Year, depending on the year
  const newYear = storedPerson({ city: TOKYO, birthDate: "1990-01-01", birthTime: "05:00" });

  it("casts every year's solar return within a day of the birthday, on either side of the UTC New Year", () => {
    const sun = natalChart(newYear).points.find((p) => p.id === "sun")!.longitude;
    for (let year = 2024; year <= 2031; year++) {
      const birthday = new Date(Date.UTC(year, 11, 31, 20));
      const { date } = solarReturn(sun, birthday, TOKYO.lat, TOKYO.lon, "placidus")!;
      expect(Math.abs(date.getTime() - birthday.getTime())).toBeLessThan(86_400_000);
    }
  });

  it("keeps a birthday on the first day of the year as a single period, not one of a few hours", () => {
    expect(yearForecast(newYear, 2026).periods.map((p) => [p.from.toISOString(), p.until])).toEqual([["2025-12-31T20:00:00.000Z", undefined]]);
  });
});

describe("transits that last for years", () => {
  const person = storedPerson({ city: SAO_PAULO, birthDate: "1975-06-15", birthTime: "14:10" });
  const [plan2027, plan2028] = [yearForecast(person, 2027), yearForecast(person, 2028)];

  it("keeps every pass of a cycle that began more than two years before the plan", () => {
    const pluto = plan2027.transits.find((s) => s.cycle.transiting === "pluto" && s.cycle.aspect === "square" && s.cycle.natal === "asc")!;
    expect(pluto.cycle.start.toISOString().slice(0, 10)).toBe("2023-02-04");
    expect(pluto.cycle.exact).toHaveLength(5);
  });

  it("gives a cycle the same id in every plan it runs through, so its reading is found again", () => {
    const shared = plan2028.transits.filter((s) => s.cycle.start < new Date("2027-12-01") && s.cycle.end > new Date("2028-02-01"));
    const ids2027 = new Set(plan2027.transits.map((s) => s.cycle.id));
    expect(shared.length).toBeGreaterThan(0);
    for (const s of shared) expect(ids2027).toContain(s.cycle.id);
  });
});
