import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getDictionary } from "@/i18n/dictionaries";
import { factsBuilder } from "@/lib/brain/facts";
import { missingJobs } from "@/lib/readings/jobs";
import { storedPerson } from "@/test/fixtures";
import { planView, type StoredReadings } from "./plan-view";
import { yearForecast } from "./year";

/*
 * Regression snapshots of what the engine hands to the pages and to the LLM, for one fixed chart and one fixed
 * "now". A refactor must leave them unchanged; a change on purpose updates them in the same commit, named in the PR.
 */

const person = storedPerson();
const forecast = yearForecast(person, 2027);
const NOTHING: StoredReadings = { transit: () => null, year: () => null, month: () => null, period: () => null, week: () => null, day: () => null };

beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2027-03-10T15:00:00Z"));
});
afterAll(() => vi.useRealTimers());

describe("engine output", () => {
  it("plan view", () => {
    expect(planView(forecast, person.city.tz, getDictionary("pt-BR"))).toMatchSnapshot();
  });

  it("facts for every level", () => {
    const facts = factsBuilder(forecast, person.city.tz, getDictionary("pt-BR"));
    expect({
      year: facts.year(forecast.transits.slice(0, 10)),
      periods: forecast.periods.map((_, i) => facts.period(i)),
      transit: facts.transit(forecast.transits[0]),
      month: facts.month(8),
      week: facts.week("2027-03-07"),
      day: facts.day("2027-03-10"),
    }).toMatchSnapshot();
  });

  it("missing jobs, with nothing stored and with the base written", () => {
    const empty = missingJobs(forecast, NOTHING);
    expect({ base: empty.base, weeks: empty.weeks.length, days: empty.days.length, firstWeek: empty.weeks[0], lastWeek: empty.weeks.at(-1) }).toMatchSnapshot();
    const written = { ...NOTHING, year: () => ({}), period: () => ({}), transit: () => ({}), month: () => ({}) } as unknown as StoredReadings;
    expect(missingJobs(forecast, written).base).toEqual([]);
  });
});
