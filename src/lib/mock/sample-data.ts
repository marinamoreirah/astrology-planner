import type { City, Person } from "@/lib/people/types";
import type { Locale } from "@/i18n/config";
import type { DayEntry, Lunation, NatalChartView, PeriodSummary, TransitReading } from "@/lib/astro/types";
import { sampleCopyEn } from "./copy.en";
import { sampleCopyPtBR } from "./copy.pt-BR";

/**
 * SAMPLE DATA for the design system: a fictional chart.
 * The 2027 eclipse dates are real; every other position and date is illustrative.
 * Numbers live here; all user-facing text lives in copy.<locale>.ts.
 */

/* ---------------- Locale-independent structure ---------------- */

export const SAMPLE_PERSON_ID = "sample";
export const SAMPLE_YEAR = 2027;

export const SAMPLE_CITIES: City[] = [
  { name: "São Paulo", region: "SP", country: "BR", lat: -23.55, lon: -46.63, tz: "America/Sao_Paulo" },
  { name: "São Luís", region: "MA", country: "BR", lat: -2.53, lon: -44.3, tz: "America/Fortaleza" },
  { name: "São José dos Campos", region: "SP", country: "BR", lat: -23.18, lon: -45.88, tz: "America/Sao_Paulo" },
  { name: "Rio de Janeiro", region: "RJ", country: "BR", lat: -22.91, lon: -43.17, tz: "America/Sao_Paulo" },
  { name: "Belo Horizonte", region: "MG", country: "BR", lat: -19.92, lon: -43.94, tz: "America/Sao_Paulo" },
  { name: "Salvador", region: "BA", country: "BR", lat: -12.97, lon: -38.5, tz: "America/Bahia" },
  { name: "Lisbon", region: "PT", country: "PT", lat: 38.72, lon: -9.14, tz: "Europe/Lisbon" },
  { name: "New York", region: "NY", country: "US", lat: 40.71, lon: -74.01, tz: "America/New_York" },
  { name: "London", region: "GB", country: "GB", lat: 51.51, lon: -0.13, tz: "Europe/London" },
  { name: "San Francisco", region: "CA", country: "US", lat: 37.77, lon: -122.42, tz: "America/Los_Angeles" },
];

const CHART: Omit<NatalChartView, "name"> = {
  points: [
    { id: "sun", longitude: 134.3, house: 9 },
    { id: "moon", longitude: 352.1, house: 4 },
    { id: "mercury", longitude: 152.4, house: 9 },
    { id: "venus", longitude: 118.7, house: 8 },
    { id: "mars", longitude: 219.2, house: 11 },
    { id: "jupiter", longitude: 287.5, house: 2 },
    { id: "saturn", longitude: 324.0, house: 3, retrograde: true },
    { id: "uranus", longitude: 281.6, house: 2, retrograde: true },
    { id: "neptune", longitude: 289.9, house: 2, retrograde: true },
    { id: "pluto", longitude: 226.4, house: 11 },
    { id: "chiron", longitude: 98.2, house: 8 },
    { id: "northNode", longitude: 312.5, house: 3 },
    { id: "asc", longitude: 243.0 },
    { id: "mc", longitude: 165.0 },
  ],
  cusps: [243, 275, 310, 345, 18, 45, 63, 95, 128, 165, 198, 225],
  aspects: [
    { a: "sun", b: "saturn", aspect: "opposition", orb: 9.7 },
    { a: "sun", b: "mars", aspect: "square", orb: 5.1 },
    { a: "moon", b: "mercury", aspect: "opposition", orb: 0.3 },
    { a: "venus", b: "jupiter", aspect: "opposition", orb: 1.2 },
    { a: "mercury", b: "jupiter", aspect: "trine", orb: 4.9 },
    { a: "mars", b: "pluto", aspect: "conjunction", orb: 7.2 },
    { a: "moon", b: "mars", aspect: "trine", orb: 7.1 },
    { a: "venus", b: "moon", aspect: "trine", orb: 6.6 },
    { a: "mercury", b: "asc", aspect: "square", orb: 0.6 },
  ],
};

type TransitShape = Omit<TransitReading, "title" | "summary" | "positives" | "negatives" | "attention" | "opportunities" | "connections"> & {
  connections: Omit<TransitReading["connections"][number], "label">[];
};

export const TRANSIT_IDS = ["jup-sun", "pluto-mars", "eclipse-aug", "sat-sun", "ura-mer", "mars-moon"] as const;
export type SampleTransitId = (typeof TRANSIT_IDS)[number];

const TRANSITS: Record<SampleTransitId, TransitShape> = {
  "jup-sun": {
    id: "jup-sun", transiting: "jupiter", aspect: "conjunction", natal: "sun", sign: "leo", natalHouse: 9,
    nature: "favorable", intensity: 4, start: "2026-09-10", end: "2027-05-05",
    exact: ["2026-10-02", "2027-02-11", "2027-04-14"],
    connections: [
      { date: "2026-10-02", status: "past" },
      { date: "2027-02-11", status: "past" },
      { date: "2027-04-14", status: "current" },
      { date: "2038-09-01", status: "future" },
    ],
  },
  "pluto-mars": {
    id: "pluto-mars", transiting: "pluto", aspect: "square", natal: "mars", sign: "aquarius", natalHouse: 2,
    nature: "tense", intensity: 5, start: "2026-12-20", end: "2028-11-30",
    exact: ["2027-03-08", "2027-07-22", "2028-01-15"],
    connections: [
      { date: "2023-03-23", status: "past" },
      { date: "2027-03-08", status: "current" },
      { date: "2027-07-22", status: "future" },
      { date: "2028-01-15", status: "future" },
    ],
  },
  "eclipse-aug": {
    id: "eclipse-aug", transiting: "sun", aspect: "conjunction", natal: "sun", sign: "leo", natalHouse: 9,
    nature: "eclipse", intensity: 5, start: "2027-07-19", end: "2027-08-16", exact: ["2027-08-02"],
    connections: [
      { date: "2026-02-17", status: "past" },
      { date: "2026-08-12", status: "past" },
      { date: "2027-08-02", status: "current" },
      { date: "2028-01-26", status: "future" },
    ],
  },
  "sat-sun": {
    id: "sat-sun", transiting: "saturn", aspect: "trine", natal: "sun", sign: "aries", natalHouse: 4,
    nature: "favorable", intensity: 3, start: "2027-03-01", end: "2027-12-20", exact: ["2027-04-30", "2027-10-18"],
    connections: [
      { date: "2027-04-30", status: "current" },
      { date: "2027-10-18", status: "future" },
    ],
  },
  "ura-mer": {
    id: "ura-mer", transiting: "uranus", aspect: "square", natal: "mercury", sign: "gemini", natalHouse: 6,
    nature: "tense", intensity: 3, start: "2027-05-15", end: "2028-02-10", exact: ["2027-06-25", "2027-12-30"],
    connections: [
      { date: "2027-06-25", status: "current" },
      { date: "2027-12-30", status: "future" },
    ],
  },
  "mars-moon": {
    id: "mars-moon", transiting: "mars", aspect: "opposition", natal: "moon", sign: "virgo", natalHouse: 10,
    nature: "tense", intensity: 2, start: "2027-08-18", end: "2027-08-24", exact: ["2027-08-21"],
    connections: [],
  },
};

const LUNATIONS_AUG: Omit<Lunation, "touches">[] = [
  { date: "2027-08-02", kind: "new", phase: 0, longitude: 129.9, eclipse: "solar-total", natalHouse: 9 },
  { date: "2027-08-09", kind: "firstQuarter", phase: 0.25, longitude: 226.5, natalHouse: 11 },
  { date: "2027-08-17", kind: "full", phase: 0.5, longitude: 324.2, eclipse: "lunar-penumbral", natalHouse: 3 },
  { date: "2027-08-24", kind: "lastQuarter", phase: 0.75, longitude: 61.0, natalHouse: 6 },
  { date: "2027-08-31", kind: "new", phase: 0, longitude: 158.0, natalHouse: 9 },
];

const DAYS_AUG: (Omit<DayEntry, "lunation" | "note"> & { lunationIndex?: number; hasNote?: boolean })[] = [
  { date: "2027-08-02", lunationIndex: 0, transitIds: ["eclipse-aug"], highlight: true },
  { date: "2027-08-03", transitIds: ["eclipse-aug"] },
  { date: "2027-08-09", lunationIndex: 1, transitIds: [] },
  { date: "2027-08-12", transitIds: ["pluto-mars"], hasNote: true },
  { date: "2027-08-17", lunationIndex: 2, transitIds: [], highlight: true },
  { date: "2027-08-20", transitIds: ["mars-moon"] },
  { date: "2027-08-21", transitIds: ["mars-moon"], highlight: true },
  { date: "2027-08-22", transitIds: ["mars-moon"] },
  { date: "2027-08-24", lunationIndex: 3, transitIds: [] },
  { date: "2027-08-27", transitIds: ["sat-sun"] },
  { date: "2027-08-31", lunationIndex: 4, transitIds: [] },
];

const ECLIPSES_2027 = [
  { date: "2027-02-06", kind: "solar" as const },
  { date: "2027-02-20", kind: "lunar" as const },
  { date: "2027-07-18", kind: "lunar" as const },
  { date: "2027-08-02", kind: "solar" as const },
  { date: "2027-08-17", kind: "lunar" as const },
];

/* ---------------- Localized copy ---------------- */

export type TransitCopy = Pick<TransitReading, "title" | "summary" | "positives" | "negatives" | "attention" | "opportunities"> & {
  /** One label per entry in the transit's `connections`, same order. */
  connections: string[];
};

export type SampleCopy = {
  chartName: string;
  /** The sample person's own words about the year. */
  goals: string;
  yearSummary: PeriodSummary;
  transits: Record<SampleTransitId, TransitCopy>;
  /** Keyed by lunation date. */
  lunationTouches: Record<string, string>;
  /** Keyed by day date. */
  dayNotes: Record<string, string>;
  monthSummary: PeriodSummary;
  weekSummary: PeriodSummary;
  /** Keyed by eclipse date. */
  eclipseLabels: Record<string, string>;
};

const COPY: Record<Locale, SampleCopy> = { en: sampleCopyEn, "pt-BR": sampleCopyPtBR };

/* ---------------- Assembled sample ---------------- */

export function getSampleData(locale: Locale) {
  const copy = COPY[locale];
  const transits: TransitReading[] = TRANSIT_IDS.map((id) => {
    const shape = TRANSITS[id];
    const c = copy.transits[id];
    return {
      ...shape,
      ...c,
      connections: shape.connections.map((hit, i) => ({ ...hit, label: c.connections[i] })),
    };
  });
  const lunations: Lunation[] = LUNATIONS_AUG.map((l) => ({ ...l, touches: copy.lunationTouches[l.date] }));
  const days: DayEntry[] = DAYS_AUG.map(({ lunationIndex, hasNote, ...d }) => ({
    ...d,
    lunation: lunationIndex === undefined ? undefined : lunations[lunationIndex],
    note: hasNote ? copy.dayNotes[d.date] : undefined,
  }));

  const person: Person = {
    id: SAMPLE_PERSON_ID,
    name: "Sam",
    birthDate: "1990-08-06",
    birthTime: "14:35",
    timePrecision: "exact",
    city: SAMPLE_CITIES[0],
    houseSystem: "placidus",
    goals: copy.goals,
    planYears: [2027],
  };

  return {
    person,
    chart: { name: copy.chartName, ...CHART } satisfies NatalChartView,
    cities: SAMPLE_CITIES,
    transits,
    byId: Object.fromEntries(transits.map((t) => [t.id, t])) as Record<SampleTransitId, TransitReading>,
    days,
    yearSummary: copy.yearSummary,
    monthSummary: copy.monthSummary,
    weekSummary: copy.weekSummary,
    weekStart: "2027-08-15",
    yearBars: transits.filter((t) => t.id !== "mars-moon" && t.id !== "eclipse-aug"),
    eclipses: ECLIPSES_2027.map((e) => ({ ...e, label: copy.eclipseLabels[e.date] })),
  };
}

export type SampleData = ReturnType<typeof getSampleData>;
