import { mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { openDb } from "@/lib/db";
import { providerConfig } from "@/lib/brain/provider";
import { createPerson } from "@/lib/people/repository";
import { saveReading, usageByDay } from "@/lib/readings/repository";
import { setEnvVars } from "./env-file";
import { appLocale, deleteEverything, llmChoice, prices, saveAppLocale, saveLlmChoice, savePrices } from "./repository";

const person = {
  name: "Sam",
  birthDate: "1990-08-06",
  birthTime: "14:35",
  timePrecision: "exact" as const,
  city: { name: "São Paulo", region: "São Paulo", country: "BR", lat: -23.5475, lon: -46.6361, tz: "America/Sao_Paulo" },
  houseSystem: "placidus" as const,
  goals: "",
};

describe("settings", () => {
  it("keeps the app's language until everything is deleted", () => {
    const db = openDb(":memory:");
    expect(appLocale(db)).toBeNull();
    saveAppLocale(db, "pt-BR");
    expect(appLocale(db)).toBe("pt-BR");
    deleteEverything(db);
    expect(appLocale(db)).toBeNull();
  });

  it("writes keys into the env file, replacing or adding their line, readable only by its owner", () => {
    const file = join(mkdtempSync(join(tmpdir(), "env-")), ".env.local");
    writeFileSync(file, "LLM_PROVIDER=anthropic\nANTHROPIC_API_KEY=old\n");
    setEnvVars({ ANTHROPIC_API_KEY: "sk-ant-new", OPENAI_API_KEY: "sk-o" }, file);
    expect(readFileSync(file, "utf8")).toBe("LLM_PROVIDER=anthropic\nANTHROPIC_API_KEY=sk-ant-new\nOPENAI_API_KEY=sk-o\n");
    expect(statSync(file).mode & 0o777).toBe(0o600);
    setEnvVars({ ANTHROPIC_API_KEY: "", OPENAI_API_KEY: "" }, file);
    expect(readFileSync(file, "utf8")).toBe("LLM_PROVIDER=anthropic\nANTHROPIC_API_KEY=\nOPENAI_API_KEY=\n");
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.OPENAI_API_KEY;
  });

  it("keeps the provider and model picked in the app, which win over .env.local", () => {
    const db = openDb(":memory:");
    expect(llmChoice(db)).toEqual({});
    saveLlmChoice(db, { provider: "openai", model: "some-model" });
    const choice = llmChoice(db);
    expect(choice).toEqual({ provider: "openai", model: "some-model" });

    const env = { LLM_PROVIDER: "anthropic", LLM_MODEL: "env-model", ANTHROPIC_API_KEY: "a", OPENAI_API_KEY: "o" };
    expect(providerConfig(env, choice)).toMatchObject({ ok: true, provider: "openai", model: "some-model" });
    // The env model belongs to the env provider, so another provider falls back to its own default
    expect(providerConfig(env, { provider: "openai" })).toEqual({ ok: false, problem: "missingModel" });
    expect(providerConfig(env, { provider: "anthropic" })).toMatchObject({ model: "env-model" });
  });

  it("keeps prices until they are cleared", () => {
    const db = openDb(":memory:");
    expect(prices(db)).toBeNull();
    savePrices(db, { input: 5, output: 25 });
    expect(prices(db)).toEqual({ input: 5, output: 25 });
    savePrices(db, null);
    expect(prices(db)).toBeNull();
  });

  it("counts every reading written, rewrites included, and deletes everything", () => {
    const db = openDb(":memory:");
    const personId = createPerson(db, person, 2027);
    const key = { personId, year: 2027, locale: "en", kind: "year" as const, ref: "2027" };
    const meta = { engineVersion: 1, model: "m", usage: { inputTokens: 100, outputTokens: 10 } };
    saveReading(db, key, {}, meta);
    saveReading(db, key, {}, meta);
    const [day] = usageByDay(db);
    expect(day).toMatchObject({ readings: 2, inputTokens: 200, outputTokens: 20 });

    saveLlmChoice(db, { provider: "anthropic", model: "m" });
    deleteEverything(db);
    for (const table of ["people", "plans", "readings", "settings", "usage"]) {
      expect(db.prepare(`SELECT count(*) AS n FROM ${table}`).get()).toEqual({ n: 0 });
    }
  });
});
