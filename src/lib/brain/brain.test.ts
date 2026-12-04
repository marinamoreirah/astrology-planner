import { describe, expect, it } from "vitest";
import { MockLanguageModelV4 } from "ai/test";
import type { Person } from "@/lib/people/types";
import { yearForecast } from "@/lib/forecast/year";
import { getDictionary } from "@/i18n/dictionaries";
import { SIGN_ORDER } from "@/lib/astro/symbols";
import { houseOf } from "@/lib/astro/houses";
import { factsBuilder } from "./facts";
import { interpretTransit, interpretYear } from "./interpret";
import { systemPrompt } from "./methodology";
import { providerConfig } from "./provider";

const person: Person = {
  id: "p",
  name: "Unmistakable Name",
  birthDate: "1992-10-05",
  birthTime: "00:20",
  timePrecision: "exact",
  city: { name: "Recife", region: "Pernambuco", country: "BR", lat: -8.05, lon: -34.88, tz: "America/Recife" },
  houseSystem: "placidus",
  goals: "",
  planYears: [2027],
};
const forecast = yearForecast(person, 2027);
const facts = factsBuilder(forecast, person.city.tz, getDictionary("pt-BR"));

/** A model that answers every call with `json` and records the prompts it received. */
function mockModel(json: unknown) {
  const calls: string[] = [];
  const model = new MockLanguageModelV4({
    doGenerate: async (options) => {
      calls.push(JSON.stringify(options.prompt));
      return {
        content: [{ type: "text", text: JSON.stringify(json) }],
        finishReason: { unified: "stop", raw: undefined },
        usage: { inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined }, outputTokens: { total: 20, text: 20, reasoning: undefined } },
        warnings: [],
      };
    },
  });
  return { model, calls };
}

const reading = {
  summary: "Saturn opposes your Sun three times between May 2026 and February 2027.",
  positives: ["You tend to see clearly which commitments still make sense."],
  negatives: ["Tiredness usually builds up when the calendar is too full."],
  attention: ["Around February 20, 2027, review deadlines before you agree to new ones."],
  opportunities: ["On February 20, 2027, the last pass tends to settle what you rebuilt."],
};

describe("provider config", () => {
  it("uses the Anthropic default model when none is set", () => {
    expect(providerConfig({ LLM_PROVIDER: "anthropic", ANTHROPIC_API_KEY: "k" })).toMatchObject({ ok: true, model: "claude-opus-5-5" });
  });

  it("explains what is missing", () => {
    expect(providerConfig({})).toEqual({ ok: false, problem: "unknownProvider" });
    expect(providerConfig({ LLM_PROVIDER: "anthropic", ANTHROPIC_API_KEY: " " })).toEqual({ ok: false, problem: "missingKey" });
    expect(providerConfig({ LLM_PROVIDER: "openai", OPENAI_API_KEY: "k" })).toEqual({ ok: false, problem: "missingModel" });
    expect(providerConfig({ LLM_PROVIDER: "openai", OPENAI_API_KEY: "k", LLM_MODEL: "some-model" })).toMatchObject({ ok: true, model: "some-model" });
  });
});

describe("facts sent to the provider", () => {
  it("leave out the name, birth data and place", () => {
    const json = JSON.stringify(facts.year(forecast.transits.slice(0, 10)));
    for (const secret of ["Unmistakable", "1992", "00:20", "Recife", "-8.05", "-34.88"]) expect(json).not.toContain(secret);
  });

  it("name planets and signs in the reading's language", () => {
    const json = JSON.stringify(facts.transit(forecast.transits[0]));
    expect(json).toContain("Saturno");
    expect(json).not.toMatch(/"saturn"|"aries"/);
  });

  it("give weeks and days the daily rhythm, and keep months to the larger events", () => {
    const week = facts.week("2027-05-02");
    expect(week.moonByDay).toHaveLength(7);
    expect(week.contacts.length).toBeGreaterThan(0);
    // Venus rules the year until the birthday, so the Sun opposite natal Venus on May 2 involves the lord
    expect(week.contacts.find((c) => c.contact.includes("Vênus"))?.involvesLordOfTheYear).toBe(true);
    expect(facts.month(5).contacts).toEqual([]);
    // The orb limits stay out of spans: a limit inside the week reads like an event
    expect(JSON.stringify(week)).not.toContain("inOrbFrom");
    expect(facts.month(5).moonByDay).toEqual([]);
  });

  it("place Moons and stations in their natal house", () => {
    const may = facts.week("2027-05-02");
    expect(may.moons[0]).toMatchObject({ phase: "Lua Nova", sign: "Touro" });
    expect(may.moons[0].natalHouse).toBeGreaterThan(0);
    expect(may.sky.find((s) => s.event.startsWith("Plutão"))?.natalHouse).toBeGreaterThan(0);
    // Sign changes carry the house the new sign begins in
    const first = forecast.ingresses[0];
    const month = facts.month(first.date.getUTCMonth() + 1);
    expect(month.sky.find((s) => s.event.includes(getDictionary("pt-BR").signs[first.sign]))?.natalHouse).toBeGreaterThan(0);
  });

  it("place a planet moving back into a sign where that sign ends", () => {
    // 2027 has retrograde re-entries (Mercury does it every few months), so the case always runs
    const back = forecast.ingresses.find((x) => x.retrograde)!;
    const month = facts.month(back.date.getUTCMonth() + 1);
    const label = getDictionary("pt-BR").plan.ingress(back.body, back.sign, true);
    const end = (SIGN_ORDER.indexOf(back.sign) * 30 + 29.5) % 360;
    expect(month.sky.find((s) => s.event === label)?.natalHouse).toBe(houseOf(end, forecast.chart.cusps));
  });

  it("carry the passes, the cycle and the natal house", () => {
    // Angles have no house of their own, so take the strongest transit to a planet
    const top = facts.transit(forecast.transits.find((s) => s.cycle.natal !== "asc" && s.cycle.natal !== "mc")!);
    expect(top.exactPasses.length).toBeGreaterThan(0);
    expect(top.natalPoint.house).toBeGreaterThan(0);
  });
});

describe("interpretation", () => {
  it("returns the reading in the schema, with the voice guide in the system prompt", async () => {
    const { model, calls } = mockModel(reading);
    const result = await interpretTransit(facts.transit(forecast.transits[0]), { model, locale: "en", goals: "Finish my degree" });
    expect(result).toEqual(reading);
    expect(calls[0]).toContain("Answer in English only");
    expect(calls[0]).toContain("Finish my degree");
  });

  it("rejects an answer that breaks the schema", async () => {
    const { model } = mockModel({ ...reading, positives: [] });
    await expect(interpretTransit(facts.transit(forecast.transits[0]), { model, locale: "en" })).rejects.toThrow();
  });

  it("writes the year summary", async () => {
    const summary = { theme: "Rebuilding commitments", body: "The year asks for structure.", focus: ["Review deadlines."], avoid: ["Overbooking."] };
    const { model } = mockModel(summary);
    expect(await interpretYear(facts.year(forecast.transits.slice(0, 10)), { model, locale: "pt-BR" })).toEqual(summary);
  });

  it("writes the Portuguese prompt in Portuguese, with the language of the answer stated", () => {
    const prompt = systemPrompt("pt-BR");
    expect(prompt).toContain("Responda somente em português do Brasil");
    expect(prompt).toContain("Nunca escreva \"passe\"");
    expect(prompt).not.toContain("<!--");
  });
});
