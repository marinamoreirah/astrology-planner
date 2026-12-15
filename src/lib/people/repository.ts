import "server-only";
import { randomUUID } from "node:crypto";
import type { Db } from "@/lib/db";
import { deleteReadings } from "@/lib/readings/repository";
import type { City, HouseSystem, Person, TimePrecision } from "./types";

/** Everything a person is made of, minus what the database assigns. */
export type PersonInput = Omit<Person, "id" | "planYears">;

type PersonRow = {
  id: string;
  name: string;
  birth_date: string;
  birth_time: string;
  time_precision: TimePrecision;
  city: string;
  house_system: HouseSystem;
  goals: string;
  plan_years: string | null;
};

const SELECT_PERSON = `
  SELECT p.*, (SELECT group_concat(year) FROM plans WHERE person_id = p.id) AS plan_years
  FROM people p`;

const fromRow = (r: PersonRow): Person => ({
  id: r.id,
  name: r.name,
  birthDate: r.birth_date,
  birthTime: r.birth_time,
  timePrecision: r.time_precision,
  city: JSON.parse(r.city) as City,
  houseSystem: r.house_system,
  goals: r.goals,
  planYears: r.plan_years ? r.plan_years.split(",").map(Number).sort((a, b) => a - b) : [],
});

const params = (p: PersonInput) => ({
  name: p.name,
  birth_date: p.birthDate,
  birth_time: p.birthTime,
  time_precision: p.timePrecision,
  city: JSON.stringify(p.city),
  house_system: p.houseSystem,
  goals: p.goals,
});

export function listPeople(db: Db): Person[] {
  return (db.prepare(`${SELECT_PERSON} ORDER BY p.name COLLATE NOCASE`).all() as PersonRow[]).map(fromRow);
}

export function findPerson(db: Db, id: string): Person | null {
  const row = db.prepare(`${SELECT_PERSON} WHERE p.id = ?`).get(id) as PersonRow | undefined;
  return row ? fromRow(row) : null;
}

/** Creates a person together with their first plan, for `year`. */
export function createPerson(db: Db, input: PersonInput, year: number): string {
  const id = randomUUID();
  db.transaction(() => {
    db.prepare(
      `INSERT INTO people (id, name, birth_date, birth_time, time_precision, city, house_system, goals)
       VALUES (@id, @name, @birth_date, @birth_time, @time_precision, @city, @house_system, @goals)`,
    ).run({ id, ...params(input) });
    db.prepare("INSERT INTO plans (person_id, year) VALUES (?, ?)").run(id, year);
  })();
  return id;
}

/** Adds a plan for `year`; a year already planned stays as it is. False when the person does not exist. */
export function addPlan(db: Db, personId: string, year: number): boolean {
  if (!db.prepare("SELECT 1 FROM people WHERE id = ?").get(personId)) return false;
  db.prepare("INSERT OR IGNORE INTO plans (person_id, year) VALUES (?, ?)").run(personId, year);
  return true;
}

/**
 * Updates a person. Readings are written from the birth data, place, house system and goals, so they are
 * discarded when any of those change; a new name changes nothing the LLM sees, so readings survive it.
 */
export function updatePerson(db: Db, id: string, input: PersonInput): boolean {
  return db.transaction(() => {
    const before = db.prepare("SELECT * FROM people WHERE id = ?").get(id) as PersonRow | undefined;
    if (!before) return false;
    const after = params(input);
    db.prepare(
      `UPDATE people SET name = @name, birth_date = @birth_date, birth_time = @birth_time, time_precision = @time_precision,
       city = @city, house_system = @house_system, goals = @goals, updated_at = datetime('now') WHERE id = @id`,
    ).run({ id, ...after });
    const readingsChange = (Object.keys(after) as (keyof typeof after)[]).some((k) => k !== "name" && after[k] !== before[k]);
    if (readingsChange) deleteReadings(db, id);
    return true;
  })();
}

/** Deletes a person; their plans go with them (ON DELETE CASCADE). */
export function deletePerson(db: Db, id: string): boolean {
  return db.prepare("DELETE FROM people WHERE id = ?").run(id).changes > 0;
}
