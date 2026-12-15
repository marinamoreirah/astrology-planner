import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { openDb, SCHEMA_VERSION } from "@/lib/db";
import { SAO_PAULO, personInput } from "@/test/fixtures";
import { addPlan, createPerson, deletePerson, findPerson, listPeople, updatePerson } from "./repository";
import { validatePerson } from "./validation";

const input = personInput({ name: "Sam", birthDate: "1990-08-06", birthTime: "14:35", city: SAO_PAULO, goals: "Publish a book" });

describe("people repository", () => {
  it("creates a person with a first plan, then lists, updates and deletes them", () => {
    const db = openDb(":memory:");
    const id = createPerson(db, input, 2027);

    expect(findPerson(db, id)).toEqual({ id, ...input, planYears: [2027] });
    expect(listPeople(db).map((p) => p.name)).toEqual(["Sam"]);

    expect(updatePerson(db, id, { ...input, name: "Samuel", timePrecision: "unknown", birthTime: "" })).toBe(true);
    expect(findPerson(db, id)).toMatchObject({ name: "Samuel", timePrecision: "unknown", birthTime: "" });

    expect(deletePerson(db, id)).toBe(true);
    expect(findPerson(db, id)).toBeNull();
    expect(db.prepare("SELECT count(*) AS n FROM plans").get()).toEqual({ n: 0 });
  });

  it("reports updates and deletes of unknown ids", () => {
    const db = openDb(":memory:");
    expect(updatePerson(db, "nobody", input)).toBe(false);
    expect(deletePerson(db, "nobody")).toBe(false);
  });

  it("adds a plan once, and none for a person who does not exist", () => {
    const db = openDb(":memory:");
    const id = createPerson(db, personInput(), 2027);
    expect(addPlan(db, id, 2029)).toBe(true);
    expect(addPlan(db, id, 2029)).toBe(true);
    expect(findPerson(db, id)?.planYears).toEqual([2027, 2029]);
    expect(addPlan(db, "nobody", 2029)).toBe(false);
  });

  it("migrates a new database to the latest schema once", () => {
    const db = openDb(":memory:");
    expect(db.pragma("user_version", { simple: true })).toBe(SCHEMA_VERSION);
  });

  it("refuses to roll back a database written by newer code", () => {
    const path = join(mkdtempSync(join(tmpdir(), "astro-")), "test.db");
    openDb(path).pragma("user_version = 99");
    expect(() => openDb(path)).toThrow(/newer than this code/);
  });
});

describe("validatePerson", () => {
  const form = (overrides: Record<string, string>) => {
    const f = new FormData();
    const base = { ...input, city: JSON.stringify(SAO_PAULO) };
    for (const [k, v] of Object.entries({ ...base, ...overrides })) f.set(k, String(v));
    return f;
  };

  it("accepts a complete person", () => {
    expect(validatePerson(form({}))).toEqual({ ok: true, person: input });
  });

  it("returns one dictionary key per invalid field", () => {
    const result = validatePerson(form({ name: " ", birthDate: "1990-02-31", birthTime: "", city: "" }));
    expect(result).toEqual({
      ok: false,
      errors: { name: "nameRequired", birthDate: "dateInvalid", birthTime: "timeRequired", city: "cityRequired" },
    });
  });

  it("rejects dates before 1900 and in the future", () => {
    expect(validatePerson(form({ birthDate: "1899-12-31" }))).toMatchObject({ errors: { birthDate: "dateRange" } });
    expect(validatePerson(form({ birthDate: "2999-01-01" }))).toMatchObject({ errors: { birthDate: "dateRange" } });
  });

  it("takes today from this computer's calendar, not from UTC", () => {
    vi.useFakeTimers();
    try {
      for (const now of [new Date(2027, 2, 10, 0, 30), new Date(2027, 2, 10, 23, 30)]) {
        vi.setSystemTime(now);
        expect(validatePerson(form({ birthDate: "2027-03-10" })).ok).toBe(true);
        expect(validatePerson(form({ birthDate: "2027-03-11" }))).toMatchObject({ errors: { birthDate: "dateRange" } });
      }
    } finally {
      vi.useRealTimers();
    }
  });

  it("drops the birth time when it is unknown, and survives a malformed city", () => {
    expect(validatePerson(form({ timePrecision: "unknown", birthTime: "10:00" }))).toMatchObject({ person: { birthTime: "" } });
    expect(validatePerson(form({ city: "{not json" }))).toMatchObject({ errors: { city: "cityRequired" } });
  });

  it("accepts an unknown time when the browser leaves out the disabled time field", () => {
    const f = form({ timePrecision: "unknown" });
    f.delete("birthTime");
    expect(validatePerson(f)).toMatchObject({ ok: true, person: { timePrecision: "unknown", birthTime: "" } });
  });
});
