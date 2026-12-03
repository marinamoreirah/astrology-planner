import "server-only";
import { connection } from "next/server";
import type { Locale } from "@/i18n/config";
import { signOf } from "@/lib/astro/symbols";
import { natalChart } from "@/lib/astro/natal";
import { db } from "@/lib/db";
import { findPerson, listPeople as listPeopleRows } from "@/lib/people/repository";
import { getDictionary } from "@/i18n/dictionaries";
import { yearForecast } from "@/lib/forecast/year";
import { planView } from "@/lib/forecast/plan-view";

/*
 * The only place pages read data from. People come from the local database and charts from the engine.
 * Plans come from the forecast layer. Every read waits for a request (connection()), because
 * the database changes at runtime and must never be frozen into a prerendered page.
 */

export async function listPeople() {
  await connection();
  return listPeopleRows(db()).map((person) => ({ person, sunSign: signOf(natalChart(person).points.find((p) => p.id === "sun")!.longitude) }));
}

export async function getPerson(id: string) {
  await connection();
  const person = findPerson(db(), id);
  return person ? { person, chart: natalChart(person) } : null;
}

export async function getPlan(personId: string, year: number, locale: Locale) {
  await connection();
  const person = findPerson(db(), personId);
  if (!person?.planYears.includes(year)) return null;
  return { person, ...planView(yearForecast(person, year), person.city.tz, getDictionary(locale)) };
}
