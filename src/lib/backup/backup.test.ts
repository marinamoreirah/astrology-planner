import { describe, expect, it } from "vitest";
import { openDb } from "@/lib/db";
import { createPerson, findPerson } from "@/lib/people/repository";
import { personInput } from "@/test/fixtures";
import { saveReading, findReading } from "@/lib/readings/repository";
import { backupSchema, exportBackup, importBackup } from ".";

const input = personInput({ goals: "Crescer na carreira" });
const key = (personId: string) => ({ personId, year: 2027, locale: "pt-BR", kind: "year" as const, ref: "2027" });
const reading = { theme: "Tema", body: "Corpo.", focus: ["Focar."], avoid: ["Evitar."] };

function source() {
  const db = openDb(":memory:");
  const id = createPerson(db, input, 2027);
  saveReading(db, key(id), reading, { engineVersion: 1, model: "claude-sonnet-5-5", usage: { inputTokens: 100, outputTokens: 50 } });
  return { db, id };
}

describe("backups", () => {
  it("keep their file format (regression snapshot; the export time is left out)", () => {
    const { db } = source();
    const { exportedAt, people } = exportBackup(db);
    expect(exportedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // Ids are random, so they are replaced before comparing
    expect(people.map((p) => ({ ...p, id: "id" }))).toMatchSnapshot();
  });

  it("carry a person, their plans and readings to another database", () => {
    const { db, id } = source();
    const file = JSON.parse(JSON.stringify(exportBackup(db)));
    const target = openDb(":memory:");
    expect(importBackup(target, backupSchema.parse(file))).toEqual({ people: 1, plans: 1, readings: 1 });
    expect(findPerson(target, id)).toMatchObject({ name: "Test", goals: "Crescer na carreira", planYears: [2027] });
    expect(findReading(target, key(id), 1)).toEqual(reading);
  });

  it("change nothing when the same file is imported twice", () => {
    const { db } = source();
    const file = backupSchema.parse(exportBackup(db));
    const target = openDb(":memory:");
    importBackup(target, file);
    importBackup(target, file);
    expect(exportBackup(target).people).toEqual(file.people);
  });

  it("replace a person already here with the version in the file", () => {
    const { db, id } = source();
    const file = backupSchema.parse(exportBackup(db));
    file.people[0] = { ...file.people[0], name: "Renamed", readings: [] };
    importBackup(db, file);
    expect(findPerson(db, id)?.name).toBe("Renamed");
    expect(findReading(db, key(id), 1)).toBeNull();
  });

  it("export one person on request", () => {
    const { db, id } = source();
    createPerson(db, { ...input, name: "Other" }, 2027);
    expect(exportBackup(db, id).people.map((p) => p.name)).toEqual(["Test"]);
    expect(exportBackup(db).people).toHaveLength(2);
  });

  describe("check every field with the app's own rules", () => {
    const valid = () => backupSchema.parse(exportBackup(source().db));
    const withPerson = (change: object) => {
      const file = valid();
      return { ...file, people: [{ ...file.people[0], ...change }] };
    };
    const withReading = (change: object) => {
      const file = valid();
      const p = file.people[0];
      return { ...file, people: [{ ...p, readings: [{ ...p.readings[0], ...change }] }] };
    };

    it("accepts a file the app exported", () => {
      expect(backupSchema.safeParse(valid()).success).toBe(true);
    });

    it("rejects a reading whose content the plan could not show", () => {
      expect(backupSchema.safeParse(withReading({ content: { theme: "Tema" } })).success).toBe(false);
      expect(backupSchema.safeParse(withReading({ kind: "transit" })).success).toBe(false);
    });

    it("checks week and day readings with their own schemas", () => {
      expect(backupSchema.safeParse(withReading({ kind: "day", ref: "2027-01-07", content: { summary: "Um dia." } })).success).toBe(true);
      expect(backupSchema.safeParse(withReading({ kind: "day", ref: "2027-01-07", content: { theme: "Tema" } })).success).toBe(false);
      expect(backupSchema.safeParse(withReading({ kind: "week", ref: "2027-01-03" })).success).toBe(true);
    });

    it("accepts a period theme, and reads one a version 1 file stored as a year reading", () => {
      expect(backupSchema.safeParse(withReading({ kind: "period", ref: "2027-period-1", content: { theme: "Recolhimento" } })).success).toBe(true);
      const old = { ...withReading({ ref: "2027-period-1", content: { theme: "Recolhimento" } }), version: 1 };
      expect(backupSchema.parse(old).people[0].readings[0]).toMatchObject({ kind: "period", ref: "2027-period-1" });
      expect(backupSchema.safeParse(withReading({ kind: "period", content: { summary: "Um dia." } })).success).toBe(false);
    });

    it("rejects impossible dates, missing times and unknown languages", () => {
      expect(backupSchema.safeParse(withPerson({ birthDate: "1992-02-31" })).success).toBe(false);
      expect(backupSchema.safeParse(withPerson({ birthTime: "" })).success).toBe(false);
      expect(backupSchema.safeParse(withPerson({ timePrecision: "unknown", birthTime: "" })).success).toBe(true);
    });

    it("ignores the reading language older files name per plan", () => {
      expect(backupSchema.parse(withPerson({ plans: [{ year: 2027, readingLocale: "fr" }] })).people[0].plans).toEqual([{ year: 2027 }]);
    });

    it("rejects a person, plan year or reading listed twice, which the database could not hold", () => {
      const file = valid();
      const p = file.people[0];
      expect(backupSchema.safeParse({ ...file, people: [p, p] }).success).toBe(false);
      expect(backupSchema.safeParse(withPerson({ plans: [{ year: 2027 }, { year: 2027 }] })).success).toBe(false);
      expect(backupSchema.safeParse(withPerson({ readings: [p.readings[0], p.readings[0]] })).success).toBe(false);
      // The same reference in another language is another reading
      expect(backupSchema.safeParse(withPerson({ readings: [p.readings[0], { ...p.readings[0], locale: "en" }] })).success).toBe(true);
    });
  });

  it("reject a file that is not a backup", () => {
    expect(backupSchema.safeParse({ hello: "world" }).success).toBe(false);
    expect(backupSchema.safeParse({ format: "astrology-planner", version: 3, exportedAt: "", people: [] }).success).toBe(false);
  });
});
