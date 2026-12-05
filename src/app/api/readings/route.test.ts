import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { personInput } from "@/test/fixtures";
import { mockModel, SAMPLE } from "@/test/mock-model";

/*
 * The readings route as the browser uses it: one request per kind, and every error it can answer. The database
 * is a throwaway one and the language model a mock, so nothing leaves this machine.
 */

// Stubbed, and restored after the file, so the env never leaks into other test files
vi.stubEnv("DATABASE_PATH", ":memory:");
const answers = vi.hoisted(() => ({ next: undefined as unknown }));
vi.mock("@/lib/brain/provider", async (original) => ({
  ...(await original<typeof import("@/lib/brain/provider")>()),
  languageModel: () => mockModel(answers.next).model,
}));

const { POST } = await import("./route");
const { db } = await import("@/lib/db");
const { createPerson } = await import("@/lib/people/repository");
const { yearForecast } = await import("@/lib/forecast/year");

const personId = createPerson(db(), personInput(), 2027);
const topCycle = yearForecast({ ...personInput(), id: personId, planYears: [2027] }, 2027).transits[0].cycle.id;

const post = (body: unknown, contentType = "application/json") =>
  POST(new Request("http://localhost/api/readings", { method: "POST", headers: { "content-type": contentType }, body: JSON.stringify(body) }));
const plan = { personId, year: 2027, locale: "pt-BR" };

beforeEach(() => {
  vi.stubEnv("LLM_PROVIDER", "anthropic");
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
});
afterAll(() => vi.unstubAllEnvs());

describe("POST /api/readings", () => {
  it.each([
    [{ kind: "transit", ref: topCycle }, SAMPLE.transit],
    [{ kind: "year" }, SAMPLE.summary],
    [{ kind: "period", index: 0 }, SAMPLE.period],
    [{ kind: "month", month: 3 }, SAMPLE.summary],
    [{ kind: "week", start: "2027-03-07" }, SAMPLE.summary],
    [{ kind: "day", date: "2027-03-10" }, SAMPLE.day],
  ])("writes a %o reading", async (job, answer) => {
    answers.next = answer;
    const res = await post({ ...plan, ...job });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ reading: answer, cached: false });
  });

  it("answers 400 to a request it cannot read", async () => {
    expect((await post({ ...plan, kind: "decade" })).status).toBe(400);
    expect((await post({ ...plan, locale: "fr", kind: "year" })).status).toBe(400);
    expect((await post({ ...plan, kind: "year" }, "text/plain")).status).toBe(400);
  });

  it("answers 404 to a plan or reading that does not exist", async () => {
    expect((await post({ ...plan, personId: "nobody", kind: "year" })).status).toBe(404);
    expect((await post({ ...plan, year: 2030, kind: "year" })).status).toBe(404);
    expect((await post({ ...plan, kind: "month", month: 13 })).status).toBe(404);
  });

  it("answers 409 with the problem when no key is set", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const res = await post({ ...plan, kind: "month", month: 4 });
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ problem: "missingKey" });
  });
});
