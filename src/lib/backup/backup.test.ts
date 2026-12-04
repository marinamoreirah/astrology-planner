import { describe, expect, it } from "vitest";
import { openDb } from "@/lib/db";
import { createPerson, findPerson, type PersonInput } from "@/lib/people/repository";
import { saveReading, findReading } from "@/lib/readings/repository";
import { backupSchema, exportBackup, importBackup } from ".";

const input: PersonInput = {
  name: "Test",
  birthDate: "1992-10-05",
  birthTime: "00:20",
  timePrecision: "exact",
  city: { name: "Recife", region: "Pernambuco", country: "BR", lat: -8.05, lon: -34.88, tz: "America/Recife" },
  houseSystem: "placidus",
  goals: "Crescer na carreira",
};
const key = (personId: string) => ({ personId, year: 2027, locale: "pt-BR", kind: "year" as const, ref: "2027" });
const reading = { theme: "Tema", body: "Corpo.", focus: ["Focar."], avoid: ["Evitar."] };

function source() {
  const db = openDb(":memory:");
  const id = createPerson(db, input, { year: 2027, readingLocale: "pt-BR" });
  saveReading(db, key(id), reading, { engineVersion: 1, model: "claude-sonnet-5-5", usage: { inputTokens: 100, outputTokens: 50 } });
  return { db, id };
}

describe("backups", () => {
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
    createPerson(db, { ...input, name: "Other" }, { year: 2027, readingLocale: "en" });
    expect(exportBackup(db, id).people.map((p) => p.name)).toEqual(["Test"]);
    expect(exportBackup(db).people).toHaveLength(2);
  });

  it("reject a file that is not a backup", () => {
    expect(backupSchema.safeParse({ hello: "world" }).success).toBe(false);
    expect(backupSchema.safeParse({ format: "astrology-planner", version: 2, exportedAt: "", people: [] }).success).toBe(false);
  });
});
