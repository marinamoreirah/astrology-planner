import type { PersonInput } from "@/lib/people/repository";
import type { Person } from "@/lib/people/types";

/*
 * The people the tests use, in one place, so every test computes the same chart. Changing one changes every
 * snapshot built on it.
 */

export const RECIFE = { name: "Recife", region: "Pernambuco", country: "BR", lat: -8.05, lon: -34.88, tz: "America/Recife" };
/** East of UTC: an event late on 31 December in UTC already falls on 1 January there. */
export const TOKYO = { name: "Tokyo", region: "Tokyo", country: "JP", lat: 35.6895, lon: 139.6917, tz: "Asia/Tokyo" };
export const SAO_PAULO = { name: "São Paulo", region: "São Paulo", country: "BR", lat: -23.5475, lon: -46.6361, tz: "America/Sao_Paulo" };

/** A person as the form sends it: born in Recife just after midnight, so the time zone and the date both matter. */
export const personInput = (over: Partial<PersonInput> = {}): PersonInput => ({
  name: "Test",
  birthDate: "1992-10-05",
  birthTime: "00:20",
  timePrecision: "exact",
  city: RECIFE,
  houseSystem: "placidus",
  goals: "",
  ...over,
});

/** The same person as stored, with a plan for 2027. */
export const storedPerson = (over: Partial<PersonInput> = {}): Person => ({ ...personInput(over), id: "test", planYears: [2027] });
