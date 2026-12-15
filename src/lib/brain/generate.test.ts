import { describe, expect, it } from "vitest";
import { MockLanguageModelV4 } from "ai/test";
import { openDb } from "@/lib/db";
import { createPerson, deletePerson, updatePerson } from "@/lib/people/repository";
import { usageByDay } from "@/lib/readings/usage";
import { personInput, storedPerson } from "@/test/fixtures";
import { mockModel, SAMPLE } from "@/test/mock-model";
import { yearForecast } from "@/lib/forecast/year";
import { voiceIssues } from "@/lib/voice/rules.mjs";
import { daySummary, monthSummary, transitReading, weekSummary, yearSummary } from "./generate";

const input = personInput();
const topCycle = yearForecast(storedPerson(), 2027).transits[0].cycle.id;

function setup() {
  const db = openDb(":memory:");
  const id = createPerson(db, input, 2027);
  return { db, plan: { personId: id, year: 2027, locale: "pt-BR" as const } };
}

describe("generating readings", () => {
  it("writes a reading once and serves it from the database afterwards", async () => {
    const { db, plan } = setup();
    const { model, prompts } = mockModel(SAMPLE.transit);
    expect(await transitReading(plan, topCycle, { db, model })).toEqual({ ok: true, reading: SAMPLE.transit, cached: false });
    expect(await transitReading(plan, topCycle, { db, model })).toEqual({ ok: true, reading: SAMPLE.transit, cached: true });
    expect(prompts).toHaveLength(1);
  });

  it("writes a stored reading again when asked, replacing it", async () => {
    const { db, plan } = setup();
    await transitReading(plan, topCycle, { db, model: mockModel(SAMPLE.transit).model });
    const again = { ...SAMPLE.transit, summary: "Uma leitura nova." };
    const { model, prompts } = mockModel(again);
    expect(await transitReading(plan, topCycle, { db, model, regenerate: true })).toEqual({ ok: true, reading: again, cached: false });
    expect(prompts).toHaveLength(1);
    expect(await transitReading(plan, topCycle, { db, model })).toMatchObject({ reading: again, cached: true });
  });

  it("keeps the stored reading when writing it again fails", async () => {
    const { db, plan } = setup();
    await transitReading(plan, topCycle, { db, model: mockModel(SAMPLE.transit).model });
    const failing = new MockLanguageModelV4({
      doGenerate: async () => {
        throw new Error("provider down");
      },
    });
    await expect(transitReading(plan, topCycle, { db, model: failing, regenerate: true })).rejects.toThrow();
    expect(await transitReading(plan, topCycle, { db, model: failing })).toMatchObject({ reading: SAMPLE.transit, cached: true });
  });

  it("asks for one rewrite when the reading breaks a voice rule, quoting the passage", async () => {
    const { db, plan } = setup();
    const slipped = { ...SAMPLE.transit, negatives: ["A sensação de carregar tudo sozinho é comum."] };
    const { model, prompts } = mockModel(slipped, SAMPLE.transit);
    const result = await transitReading(plan, topCycle, { db, model });
    expect(result).toMatchObject({ ok: true, reading: SAMPLE.transit });
    expect(prompts).toHaveLength(2);
    expect(prompts[1]).toContain("carregar tudo sozinho");
  });

  it("writes in the language it is asked for, stored under that language", async () => {
    const { db, plan } = setup();
    const { model, prompts } = mockModel(SAMPLE.summary);
    await yearSummary(plan, { db, model });
    expect(prompts[0]).toContain("Responda somente em português do Brasil");
  });

  it("says what is missing instead of calling a provider without a key", async () => {
    const { db, plan } = setup();
    expect(await transitReading(plan, topCycle, { db, env: { LLM_PROVIDER: "anthropic" } })).toEqual({ ok: false, problem: "missingKey" });
  });

  it("answers notFound for an unknown person, year, transit or month", async () => {
    const { db, plan } = setup();
    const { model } = mockModel(SAMPLE.transit);
    expect(await transitReading({ ...plan, personId: "nobody" }, topCycle, { db, model })).toMatchObject({ problem: "notFound" });
    expect(await transitReading({ ...plan, year: 2030 }, topCycle, { db, model })).toMatchObject({ problem: "notFound" });
    expect(await transitReading(plan, "pluto-trine-nothing", { db, model })).toMatchObject({ problem: "notFound" });
    expect(await monthSummary(plan, 13, { db, model })).toMatchObject({ problem: "notFound" });
  });

  it("answers notFound when the person is deleted while their reading is written, still logging the tokens spent", async () => {
    const { db, plan } = setup();
    const { model } = mockModel(SAMPLE.transit);
    const deleting = new MockLanguageModelV4({
      doGenerate: async (options) => {
        deletePerson(db, plan.personId);
        return model.doGenerate(options);
      },
    });
    expect(await transitReading(plan, topCycle, { db, model: deleting })).toEqual({ ok: false, problem: "notFound" });
    expect(usageByDay(db)).toMatchObject([{ readings: 1, inputTokens: 100, outputTokens: 50 }]);
    expect(db.prepare("SELECT count(*) AS n FROM readings").get()).toEqual({ n: 0 });
  });

  it("keeps a person's readings when only their name changes", async () => {
    const { db, plan } = setup();
    await monthSummary(plan, 8, { db, model: mockModel(SAMPLE.summary).model });
    updatePerson(db, plan.personId, { ...input, name: "Outro nome" });
    expect(await monthSummary(plan, 8, { db, model: mockModel(SAMPLE.summary).model })).toMatchObject({ cached: true });
  });

  it("discards a person's readings when their data changes", async () => {
    const { db, plan } = setup();
    const first = mockModel(SAMPLE.summary);
    await monthSummary(plan, 8, { db, model: first.model });
    updatePerson(db, plan.personId, { ...input, goals: "Mudar de cidade" });
    const second = mockModel(SAMPLE.summary);
    expect(await monthSummary(plan, 8, { db, model: second.model })).toMatchObject({ cached: false });
    expect(second.prompts[0]).toContain("Mudar de cidade");
  });
});

describe("week and day summaries", () => {
  const week = { ...SAMPLE.summary, days: [{ date: "2027-01-07", text: "Anotar intenções na Lua Nova." }] };

  it("writes a week, including one that starts in the previous year", async () => {
    const { db, plan } = setup();
    const { model, prompts } = mockModel(week);
    expect(await weekSummary(plan, "2027-01-03", { db, model })).toMatchObject({ ok: true, reading: week });
    expect(await weekSummary(plan, "2026-12-27", { db, model })).toMatchObject({ ok: true });
    expect(prompts[0]).toContain("2027-01-09");
  });

  it("writes a day in one or two sentences", async () => {
    const { db, plan } = setup();
    const { model, prompts } = mockModel({ summary: "Um dia para anotar intenções." });
    expect(await daySummary(plan, "2027-01-07", { db, model })).toMatchObject({ ok: true, reading: { summary: "Um dia para anotar intenções." } });
    expect(prompts[0]).toContain("one or two sentences");
  });

  it("refuses dates outside the plan's year, impossible dates and weeks that do not start on Sunday", async () => {
    const { db, plan } = setup();
    const { model } = mockModel(week);
    expect(await weekSummary(plan, "2028-01-02", { db, model })).toMatchObject({ problem: "notFound" });
    expect(await daySummary(plan, "2026-12-31", { db, model })).toMatchObject({ problem: "notFound" });
    expect(await daySummary(plan, "7 de janeiro", { db, model })).toMatchObject({ problem: "notFound" });
    expect(await daySummary(plan, "2027-02-31", { db, model })).toMatchObject({ problem: "notFound" });
    // The calendar's weeks start on Sunday; a week starting on a Monday would never be shown
    expect(await weekSummary(plan, "2027-01-04", { db, model })).toMatchObject({ problem: "notFound" });
  });
});

describe("voice rules", () => {
  it("catch gendered words about the reader and corrective framing", () => {
    expect(voiceIssues("Fique atento aos convites.")).toContain("assumes the reader's gender");
    expect(voiceIssues("It's not about luck, it's about timing.")).toContain("corrective framing (it's not X, it's Y)");
    expect(voiceIssues("Você tende a ter mais energia.")).toEqual([]);
  });
});
