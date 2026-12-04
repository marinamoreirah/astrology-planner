import { describe, expect, it } from "vitest";
import { MockLanguageModelV4 } from "ai/test";
import { openDb } from "@/lib/db";
import { createPerson, updatePerson } from "@/lib/people/repository";
import type { PersonInput } from "@/lib/people/repository";
import { yearForecast } from "@/lib/forecast/year";
import { voiceIssues } from "@/lib/voice/rules.mjs";
import { daySummary, monthSummary, transitReading, weekSummary, yearSummary } from "./generate";

const input: PersonInput = {
  name: "Test",
  birthDate: "1992-10-05",
  birthTime: "00:20",
  timePrecision: "exact",
  city: { name: "Recife", region: "Pernambuco", country: "BR", lat: -8.05, lon: -34.88, tz: "America/Recife" },
  houseSystem: "placidus",
  goals: "",
};
const topCycle = yearForecast({ ...input, id: "x", planYears: [2027] }, 2027).transits[0].cycle.id;

const clean = {
  summary: "Saturno faz quadratura com o seu Ascendente ao longo de 2027.",
  positives: ["Você tende a ganhar clareza sobre o que sustentar."],
  negatives: ["Cansaço e cobrança costumam aparecer."],
  attention: ["Em 1º de junho de 2027, evite decisões por impulso."],
  opportunities: ["Rotinas simples tendem a render nas passagens seguintes."],
};
const summary = { theme: "Um ano de estrutura", body: "O ano pede constância.", focus: ["Revisar prioridades."], avoid: ["Assumir tudo de uma vez."] };

/** A mock that answers with each item of `answers` in turn and records the prompts. */
function mock(...answers: unknown[]) {
  const prompts: string[] = [];
  const model = new MockLanguageModelV4({
    doGenerate: async (options) => {
      prompts.push(JSON.stringify(options.prompt));
      return {
        content: [{ type: "text", text: JSON.stringify(answers[Math.min(prompts.length - 1, answers.length - 1)]) }],
        finishReason: { unified: "stop", raw: undefined },
        usage: { inputTokens: { total: 100, noCache: 100, cacheRead: undefined, cacheWrite: undefined }, outputTokens: { total: 50, text: 50, reasoning: undefined } },
        warnings: [],
      };
    },
  });
  return { model, prompts };
}

function setup() {
  const db = openDb(":memory:");
  const id = createPerson(db, input, { year: 2027, readingLocale: "pt-BR" });
  return { db, id };
}

describe("generating readings", () => {
  it("writes a reading once and serves it from the database afterwards", async () => {
    const { db, id } = setup();
    const { model, prompts } = mock(clean);
    expect(await transitReading(id, 2027, topCycle, { db, model })).toEqual({ ok: true, reading: clean, cached: false });
    expect(await transitReading(id, 2027, topCycle, { db, model })).toEqual({ ok: true, reading: clean, cached: true });
    expect(prompts).toHaveLength(1);
  });

  it("writes a stored reading again when asked, replacing it", async () => {
    const { db, id } = setup();
    await transitReading(id, 2027, topCycle, { db, model: mock(clean).model });
    const again = { ...clean, summary: "Uma leitura nova." };
    const { model, prompts } = mock(again);
    expect(await transitReading(id, 2027, topCycle, { db, model, regenerate: true })).toEqual({ ok: true, reading: again, cached: false });
    expect(prompts).toHaveLength(1);
    expect(await transitReading(id, 2027, topCycle, { db, model })).toMatchObject({ reading: again, cached: true });
  });

  it("keeps the stored reading when writing it again fails", async () => {
    const { db, id } = setup();
    await transitReading(id, 2027, topCycle, { db, model: mock(clean).model });
    const failing = new MockLanguageModelV4({
      doGenerate: async () => {
        throw new Error("provider down");
      },
    });
    await expect(transitReading(id, 2027, topCycle, { db, model: failing, regenerate: true })).rejects.toThrow();
    expect(await transitReading(id, 2027, topCycle, { db, model: failing })).toMatchObject({ reading: clean, cached: true });
  });

  it("asks for one rewrite when the reading breaks a voice rule, quoting the passage", async () => {
    const { db, id } = setup();
    const slipped = { ...clean, negatives: ["A sensação de carregar tudo sozinho é comum."] };
    const { model, prompts } = mock(slipped, clean);
    const result = await transitReading(id, 2027, topCycle, { db, model });
    expect(result).toMatchObject({ ok: true, reading: clean });
    expect(prompts).toHaveLength(2);
    expect(prompts[1]).toContain("carregar tudo sozinho");
  });

  it("writes in the plan's language, whatever the interface language", async () => {
    const { db, id } = setup();
    const { model, prompts } = mock(summary);
    await yearSummary(id, 2027, { db, model });
    expect(prompts[0]).toContain("Responda somente em português do Brasil");
  });

  it("says what is missing instead of calling a provider without a key", async () => {
    const { db, id } = setup();
    expect(await transitReading(id, 2027, topCycle, { db, env: { LLM_PROVIDER: "anthropic" } })).toEqual({ ok: false, problem: "missingKey" });
  });

  it("answers notFound for an unknown person, year, transit or month", async () => {
    const { db, id } = setup();
    const { model } = mock(clean);
    expect(await transitReading("nobody", 2027, topCycle, { db, model })).toMatchObject({ problem: "notFound" });
    expect(await transitReading(id, 2030, topCycle, { db, model })).toMatchObject({ problem: "notFound" });
    expect(await transitReading(id, 2027, "pluto-trine-nothing", { db, model })).toMatchObject({ problem: "notFound" });
    expect(await monthSummary(id, 2027, 13, { db, model })).toMatchObject({ problem: "notFound" });
  });

  it("discards a person's readings when their data changes", async () => {
    const { db, id } = setup();
    const first = mock(summary);
    await monthSummary(id, 2027, 8, { db, model: first.model });
    updatePerson(db, id, { ...input, goals: "Mudar de cidade" });
    const second = mock(summary);
    expect(await monthSummary(id, 2027, 8, { db, model: second.model })).toMatchObject({ cached: false });
    expect(second.prompts[0]).toContain("Mudar de cidade");
  });
});

describe("week and day summaries", () => {
  const week = { ...summary, days: [{ date: "2027-01-07", text: "Anotar intenções na Lua Nova." }] };

  it("writes a week, including one that starts in the previous year", async () => {
    const { db, id } = setup();
    const { model, prompts } = mock(week);
    expect(await weekSummary(id, 2027, "2027-01-03", { db, model })).toMatchObject({ ok: true, reading: week });
    expect(await weekSummary(id, 2027, "2026-12-27", { db, model })).toMatchObject({ ok: true });
    expect(prompts[0]).toContain("2027-01-09");
  });

  it("writes a day in one or two sentences", async () => {
    const { db, id } = setup();
    const { model, prompts } = mock({ summary: "Um dia para anotar intenções." });
    expect(await daySummary(id, 2027, "2027-01-07", { db, model })).toMatchObject({ ok: true, reading: { summary: "Um dia para anotar intenções." } });
    expect(prompts[0]).toContain("one or two sentences");
  });

  it("refuses dates outside the plan's year, impossible dates and weeks that do not start on Sunday", async () => {
    const { db, id } = setup();
    const { model } = mock(week);
    expect(await weekSummary(id, 2027, "2028-01-02", { db, model })).toMatchObject({ problem: "notFound" });
    expect(await daySummary(id, 2027, "2026-12-31", { db, model })).toMatchObject({ problem: "notFound" });
    expect(await daySummary(id, 2027, "7 de janeiro", { db, model })).toMatchObject({ problem: "notFound" });
    expect(await daySummary(id, 2027, "2027-02-31", { db, model })).toMatchObject({ problem: "notFound" });
    // The calendar's weeks start on Sunday; a week starting on a Monday would never be shown
    expect(await weekSummary(id, 2027, "2027-01-04", { db, model })).toMatchObject({ problem: "notFound" });
  });
});

describe("voice rules", () => {
  it("catch gendered words about the reader and corrective framing", () => {
    expect(voiceIssues("Fique atento aos convites.")).toContain("assumes the reader's gender");
    expect(voiceIssues("It's not about luck, it's about timing.")).toContain("corrective framing (it's not X, it's Y)");
    expect(voiceIssues("Você tende a ter mais energia.")).toEqual([]);
  });
});
