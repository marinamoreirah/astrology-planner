import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { openDb } from "@/lib/db";
import { SAO_PAULO, personInput } from "@/test/fixtures";
import { providerConfig } from "@/lib/brain/provider";
import { createPerson } from "@/lib/people/repository";
import { saveReading } from "@/lib/readings/repository";
import { usageByDay } from "@/lib/readings/usage";
import { API_KEY_PATTERN } from "@/lib/brain/models.mjs";
import { setEnvVars } from "./env-file";
import { parseEnv, rewriteEnv } from "./env-text.mjs";
import { appLocale, deleteEverything, llmChoice, prices, saveAppLocale, saveLlmChoice, savePrices } from "./repository";

const person = personInput({ city: SAO_PAULO });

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

  it("rewrites env text: replaces a variable's line, adds a missing one and leaves comments and other lines alone", () => {
    const text = "# Comment\nLLM_PROVIDER=anthropic\n\nANTHROPIC_API_KEY=old\nDATABASE_PATH=./data/astrology.db";
    expect(rewriteEnv(text, { ANTHROPIC_API_KEY: "new-key", OPENAI_API_KEY: "" })).toBe(
      "# Comment\nLLM_PROVIDER=anthropic\n\nANTHROPIC_API_KEY=new-key\nDATABASE_PATH=./data/astrology.db\nOPENAI_API_KEY=\n",
    );
    expect(rewriteEnv("", { A: "1" })).toBe("A=1\n");
  });

  it("parses env text, dropping matching quotes, and reads back what it wrote", () => {
    expect(parseEnv("# A=comment\nA=1\n B = \"two words\" \nC='x'\nD=")).toEqual({ A: "1", B: "two words", C: "x", D: "" });
    const values = { ANTHROPIC_API_KEY: "sk-ant-api03-Ab_9.x", LLM_MODEL: "claude-sonnet-5-5" };
    expect(parseEnv(rewriteEnv("# keep\n", values))).toEqual(values);
  });

  it("accepts only keys that survive a round trip through .env.local", () => {
    expect(API_KEY_PATTERN.test("sk-ant-api03-Ab_9.xyz")).toBe(true);
    for (const bad of ["short", "has space-in-it", "with#hash123", "with$dollar1", "quote\"d-key1", "line\nbreak123"]) {
      expect(API_KEY_PATTERN.test(bad), bad).toBe(false);
    }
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

  it("leaves nothing deleted readable in the database file or its write-ahead log", () => {
    const path = join(mkdtempSync(join(tmpdir(), "db-")), "test.db");
    const db = openDb(path);
    createPerson(db, personInput({ name: "Zebedeu Quintanilha", goals: "Segredo guardado" }), 2027);
    deleteEverything(db);
    for (const file of [path, `${path}-wal`].filter((f) => existsSync(f))) {
      const bytes = readFileSync(file);
      expect(bytes.includes("Zebedeu"), file).toBe(false);
      expect(bytes.includes("Segredo"), file).toBe(false);
    }
    db.close();
  });
});
