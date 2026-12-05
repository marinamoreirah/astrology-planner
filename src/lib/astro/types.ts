import type { AspectId, Nature, PlanetId, SignId } from "./symbols";

/** Shapes the UI consumes. The engine (milestone 2) and the LLM layer (milestone 3) produce these objects. */

export type NatalPoint = {
  id: PlanetId;
  longitude: number;
  house?: number;
  retrograde?: boolean;
};

export type NatalChartView = {
  name: string;
  points: NatalPoint[];
  /** House cusps 1..12 as ecliptic longitudes. */
  cusps: number[];
  aspects: { a: PlanetId; b: PlanetId; aspect: AspectId; orb: number }[];
};

export type LunationKind = "new" | "firstQuarter" | "full" | "lastQuarter";

export type Lunation = {
  date: string; // ISO yyyy-mm-dd
  kind: LunationKind;
  /** 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter */
  phase: number;
  longitude: number;
  eclipse?: "solar-total" | "solar-annular" | "solar-partial" | "lunar-total" | "lunar-partial" | "lunar-penumbral";
  natalHouse?: number;
  touches?: string; // e.g. "conjunct your natal Sun"
};

export type CycleHit = {
  date: string;
  label: string; // e.g. "First pass over your Sun"
  status: "past" | "current" | "future";
};

export type TransitReading = {
  id: string;
  transiting: PlanetId;
  aspect: AspectId;
  natal: PlanetId;
  sign: SignId;
  natalHouse?: number;
  nature: Nature;
  /** 1–5 */
  intensity: number;
  start: string;
  end: string;
  exact: string[];
  title: string;
  summary: string;
  positives: string[];
  negatives: string[];
  attention: string[];
  opportunities: string[];
  connections: CycleHit[];
};

export type DayEntry = {
  date: string;
  lunation?: Lunation;
  transitIds: string[];
  highlight?: boolean;
  note?: string;
  /** The day's own summary, written by the LLM. */
  summary?: string;
  /** Advice the month and week summaries tie to this day. */
  advice?: string[];
  /** Fast planets' exact contacts to personal points: the day's rhythm, shown apart from the major events. */
  contacts?: { label: string; nature: Nature; lord: boolean }[];
};

export type PeriodSummary = {
  title: string;
  theme: string;
  body: string;
  keyDates: { date: string; label: string; nature: Nature }[];
  focus: string[];
  avoid: string[];
};

/** Everything the calendar explorer shows for one year. */
export type CalendarData = {
  year: number;
  /** Month (1–12) the calendar opens on. */
  month: number;
  transits: TransitReading[];
  days: DayEntry[];
  /** Summaries of the months that have one, by month (1–12). */
  monthSummaries?: Record<number, PeriodSummary>;
  /** The year's key transits within orb during each month (1–12), by id, strongest first: the month's active influences. */
  monthTransits: Record<number, string[]>;
  /** Summaries of the weeks that have one, by the ISO date of the week's Sunday. */
  weekSummaries?: Record<string, PeriodSummary>;
  yearBars: TransitReading[];
  eclipses: { date: string; label: string; kind: "solar" | "lunar" }[];
};
