/*
 * The shapes of the facts sent to the LLM, one per reading kind. Planets, signs and aspects are named in the
 * reading's language, and dates are civil dates (yyyy-mm-dd) in the person's time zone.
 */

export type TransitFacts = {
  transiting: string;
  aspect: string;
  natalPoint: { name: string; sign: string; house?: number };
  transitingSign: string;
  nature: string;
  intensity: number;
  /**
   * When the transit comes within orb and leaves it: limits of its influence, not events. Left out of month,
   * week and day facts, where a model reads a limit falling inside the span as something that happens.
   */
  inOrbFrom?: string;
  inOrbUntil?: string;
  exactPasses: string[];
  cycleOpenedOn?: string;
  eclipsesOnTheAxis: string[];
  moonsOnTheDegree: string[];
};

export type YearFacts = {
  year: number;
  /** The year split at the birthday, each part with its profection and the solar return in force. */
  periods: PeriodBackground[];
  progressions: { progressed: string; aspect: string; natal: string }[];
  keyTransits: TransitFacts[];
  eclipses: { date: string; kind: string; touches?: string }[];
};

export type PeriodBackground = {
  from: string;
  until?: string;
  profection: { house: number; sign: string; lordOfTheYear: string };
  solarReturn?: { date: string; risingSign: string; planetsOnTheAngles: string[] };
};

/** One part of the year, for a short theme of its own. */
export type PeriodFacts = PeriodBackground & { year: number; transitsExactInPeriod: TransitFacts[] };

/** What happens in a span of days: the base of the month, week and day summaries. */
export type SpanFacts = {
  /** First and last day of the span (both included). */
  from: string;
  until: string;
  yearTheme?: { profectionHouse: number; lordOfTheYear: string };
  /** Transits active during the span, strongest first; `exactInSpan` marks the ones that perfect in it. */
  transits: (TransitFacts & { exactInSpan: boolean })[];
  moons: { date: string; phase: string; sign: string; natalHouse?: number; eclipse?: string; touches?: string }[];
  /** Stations and sign changes, with the natal house they fall in and the natal point a station sits on. */
  sky: { date: string; event: string; natalHouse?: number; onNatalPoint?: string }[];
  /** The fast planets' exact aspects to personal points: the rhythm of each day. */
  contacts: { date: string; contact: string; involvesLordOfTheYear: boolean }[];
  /** Where the Moon is each day: its sign and the natal house it crosses. */
  moonByDay: { date: string; sign: string; natalHouse?: number }[];
};
export type MonthFacts = SpanFacts & { month: string };
export type WeekFacts = SpanFacts;
export type DayFacts = SpanFacts & { date: string };
