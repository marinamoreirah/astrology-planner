import { describe, expect, it } from "vitest";
import { DateTime } from "luxon";
import { getDictionary } from "@/i18n/dictionaries";
import { factsBuilder } from "@/lib/brain/facts";
import { storedPerson, TOKYO } from "@/test/fixtures";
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
