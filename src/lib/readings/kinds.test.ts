import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { describe, expect, it } from "vitest";
import { MIGRATIONS, openDb } from "@/lib/db";
import { createPerson } from "@/lib/people/repository";
import { personInput } from "@/test/fixtures";
import { findReading, saveReading } from "./repository";
import { usageByDay } from "./usage";
import { jobSchema, READING_KINDS, refOf, type ReadingJob } from "./kinds";
import { writeChoices } from "./write-choices";

describe("the reading kinds registry", () => {
  it("lists every kind once, in the order the plan writes them", () => {
    expect(READING_KINDS).toEqual(["year", "period", "transit", "month", "week", "day"]);
  });

  it("stores each kind under the reference the database already uses", () => {
    expect(refOf({ kind: "year" }, 2027)).toBe("2027");
    expect(refOf({ kind: "period", index: 0 }, 2027)).toBe("2027-period-1");
    expect(refOf({ kind: "transit", ref: "saturn-square-asc" }, 2027)).toBe("saturn-square-asc");
    expect(refOf({ kind: "month", month: 8 }, 2027)).toBe("2027-08");
    expect(refOf({ kind: "week", start: "2027-03-07" }, 2027)).toBe("2027-03-07");
    expect(refOf({ kind: "day", date: "2027-03-10" }, 2027)).toBe("2027-03-10");
  });

  it("checks each kind's own fields in a request", () => {
    const schema = jobSchema({});
    expect(schema.safeParse({ kind: "period", index: 1 }).success).toBe(true);
    expect(schema.safeParse({ kind: "period", index: -1 }).success).toBe(false);
    expect(schema.safeParse({ kind: "month" }).success).toBe(false);
    expect(schema.safeParse({ kind: "decade" }).success).toBe(false);
  });

  it("logs a period theme's usage under its own kind", () => {
    const db = openDb(":memory:");
    const personId = createPerson(db, personInput(), 2027);
    const key = { personId, year: 2027, locale: "en", kind: "period" as const, ref: "2027-period-1" };
    saveReading(db, key, { theme: "Tema" }, { engineVersion: 1, model: "m", usage: { inputTokens: 1, outputTokens: 1 } });
    expect(db.prepare("SELECT kind FROM usage").all()).toEqual([{ kind: "period" }]);
    expect(usageByDay(db)).toHaveLength(1);
  });

  it("moves period themes stored as year readings to their own kind when the database is upgraded", () => {
    const path = join(mkdtempSync(join(tmpdir(), "db-")), "old.db");
    const old = new Database(path);
    old.pragma("foreign_keys = ON");
    MIGRATIONS.slice(0, 5).forEach((sql) => old.exec(sql));
    old.pragma("user_version = 5");
    old.exec(`INSERT INTO people (id, name, birth_date, birth_time, time_precision, city, house_system, goals)
              VALUES ('p', 'Test', '1992-10-05', '00:20', 'exact', '{}', 'placidus', '')`);
    old.exec("INSERT INTO plans (person_id, year) VALUES ('p', 2027)");
    const insert = old.prepare(
      "INSERT INTO readings (person_id, year, locale, kind, ref, engine_version, model, content) VALUES ('p', 2027, 'en', ?, ?, 1, 'm', ?)",
    );
    insert.run("year", "2027", JSON.stringify({ theme: "Ano" }));
    insert.run("year", "2027-period-2", JSON.stringify({ theme: "Depois" }));
    old.close();

    const db = openDb(path);
    const plan = { personId: "p", year: 2027, locale: "en" };
    expect(findReading(db, { ...plan, kind: "period", ref: "2027-period-2" }, 1)).toEqual({ theme: "Depois" });
    expect(findReading(db, { ...plan, kind: "year", ref: "2027" }, 1)).toEqual({ theme: "Ano" });
    expect(db.prepare("SELECT count(*) AS n FROM readings WHERE kind = 'year'").get()).toEqual({ n: 1 });
    db.close();
  });

  describe("the write card's choices", () => {
    const jobs = (n: number, kind: "month" | "week" | "day") => Array.from({ length: n }, (_, i) => ({ kind, ...{ month: i, start: `w${i}`, date: `d${i}` } }) as unknown as ReadingJob);
    const scopes = (base: number, weeks: number, days: number) =>
      writeChoices({ base: jobs(base, "month"), weeks: jobs(weeks, "week"), days: jobs(days, "day") }).map((c) => [c.scope, c.jobs.length]);

    it("offers the base, then the weeks and the days added to it", () => {
      expect(scopes(20, 53, 365)).toEqual([["base", 20], ["weeks", 73], ["days", 438]]);
    });

    it("still offers the weeks and days once the base is written", () => {
      expect(scopes(0, 53, 365)).toEqual([["weeks", 53], ["days", 418]]);
      expect(scopes(0, 0, 365)).toEqual([["days", 365]]);
    });

    it("leaves out a choice that adds nothing, and offers nothing once all is written", () => {
      expect(scopes(5, 0, 10)).toEqual([["base", 5], ["days", 15]]);
      expect(scopes(0, 0, 0)).toEqual([]);
    });
  });
});
