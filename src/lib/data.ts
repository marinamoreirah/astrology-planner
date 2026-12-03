import "server-only";
import { connection } from "next/server";
import type { Locale } from "@/i18n/config";
import { signOf } from "@/lib/astro/symbols";
import { natalChart } from "@/lib/astro/natal";
import type { CalendarData } from "@/components/astro/calendar";
import { db } from "@/lib/db";
import { findPerson, listPeople as listPeopleRows } from "@/lib/people/repository";
import { getSampleData } from "@/lib/mock/sample-data";

/*
 * The only place pages read data from. People come from the local database and charts from the engine.
 * Year events are still the sample until slice 2. Every read waits for a request (connection()), because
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
  // Slice 2 replaces the sample events below with the person's real transits for `year`
  const sample = getSampleData(locale);
  return {
    person,
    summary: sample.yearSummary,
    keyTransits: [...sample.yearBars].sort((a, b) => b.intensity - a.intensity),
    calendar: {
      year,
      month: 8,
      transits: sample.transits,
      days: sample.days,
      monthSummary: sample.monthSummary,
      weekSummary: sample.weekSummary,
      weekStart: sample.weekStart,
      yearBars: sample.yearBars,
      eclipses: sample.eclipses,
    } satisfies CalendarData,
  };
}
