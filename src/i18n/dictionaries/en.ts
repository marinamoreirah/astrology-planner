import type { AspectId, Element, Nature, PlanetId, SignId } from "@/lib/astro/symbols";
import type { LunationKind } from "@/lib/astro/types";

/**
 * English UI dictionary. This file is the source of truth: every other locale
 * must satisfy the `Dictionary` type derived from it.
 * Writing rules for any user-facing string: docs/voice.md.
 */

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const ASPECT_VERB: Record<AspectId, string> = {
  conjunction: "conjunct",
  opposition: "opposite",
  square: "square",
  trine: "trine",
  sextile: "sextile",
  quincunx: "quincunx",
};

export const en = {
  app: {
    name: "Astrology Planner",
    tagline: "Your year in the sky, day by day.",
    underConstruction: "Under construction. The design system is in review.",
    viewDesignSystem: "View design system",
  },

  planets: {
    sun: "Sun",
    moon: "Moon",
    mercury: "Mercury",
    venus: "Venus",
    mars: "Mars",
    jupiter: "Jupiter",
    saturn: "Saturn",
    uranus: "Uranus",
    neptune: "Neptune",
    pluto: "Pluto",
    chiron: "Chiron",
    northNode: "North Node",
    southNode: "South Node",
    asc: "Ascendant",
    mc: "Midheaven",
  } satisfies Record<PlanetId, string>,

  signs: {
    aries: "Aries",
    taurus: "Taurus",
    gemini: "Gemini",
    cancer: "Cancer",
    leo: "Leo",
    virgo: "Virgo",
    libra: "Libra",
    scorpio: "Scorpio",
    sagittarius: "Sagittarius",
    capricorn: "Capricorn",
    aquarius: "Aquarius",
    pisces: "Pisces",
  } satisfies Record<SignId, string>,

  aspects: {
    conjunction: "Conjunction",
    opposition: "Opposition",
    square: "Square",
    trine: "Trine",
    sextile: "Sextile",
    quincunx: "Quincunx",
  } satisfies Record<AspectId, string>,

  nature: {
    favorable: "Favorable",
    tense: "Challenging",
    mixed: "Mixed",
    eclipse: "Eclipse",
  } satisfies Record<Nature, string>,

  elements: {
    fire: "Fire",
    earth: "Earth",
    air: "Air",
    water: "Water",
  } satisfies Record<Element, string>,

  lunations: {
    new: "New Moon",
    firstQuarter: "First Quarter",
    full: "Full Moon",
    lastQuarter: "Last Quarter",
  } satisfies Record<LunationKind, string>,

  eclipse: {
    prefix: "Eclipse",
    solar: "Solar eclipse",
    lunar: "Lunar eclipse",
  },

  dates: {
    months: MONTHS,
    monthsShort: MONTHS_SHORT,
    weekdays: WEEKDAYS,
    weekdaysShort: WEEKDAYS_SHORT,
    /** "Aug 2" or "Aug 2, 2027" */
    short: (m: number, d: number, y?: number) => `${MONTHS_SHORT[m - 1]} ${d}${y ? `, ${y}` : ""}`,
    /** "August 2, 2027" */
    dayMonthYear: (m: number, d: number, y: number) => `${MONTHS[m - 1]} ${d}, ${y}`,
    /** "Monday, August 2, 2027" */
    long: (weekday: number, m: number, d: number, y: number) => `${WEEKDAYS[weekday]}, ${MONTHS[m - 1]} ${d}, ${y}`,
  },

  reading: {
    positives: "Positive impacts",
    negatives: "Negative impacts",
    attention: "Watch out",
    opportunities: "Opportunities",
    connections: "Cycle connections",
    /** "Jupiter conjunct natal Sun · house 9" */
    transitLine: (transiting: string, aspect: AspectId, natal: string, house?: number) =>
      `${transiting} ${ASPECT_VERB[aspect]} natal ${natal}${house ? ` · house ${house}` : ""}`,
    /** "Sep 10, 2026 – May 5, 2027 · exact on Oct 2, Feb 11 · in Leo" */
    periodLine: (range: string, exacts: string, sign: string) => `${range} · exact on ${exacts} · in ${sign}`,
    intensity: (v: number) => `Intensity ${v} of 5`,
    exactOn: "Exact on",
    until: "until",
    openFull: (title: string) => `${title}: open the full reading`,
  },

  summary: {
    month: "Month summary",
    week: "Week summary",
    keyDates: "Key dates",
    focus: "Lean into",
    avoid: "Avoid",
  },

  calendar: {
    year: "Year",
    month: "Month",
    week: "Week",
    day: "Day",
    previous: "Previous",
    next: "Next",
    quietWeekday: "No major transits.",
    quietDay: "No major transits for your chart on this day. It is a good day to look after your routine.",
    exactTooltip: (date: string) => `Exact on ${date}`,
    house: (n: number) => `house ${n}`,
  },

  chart: {
    wheelLabel: (name: string) => `Chart wheel for ${name}`,
    point: "Point",
    position: "Position",
    house: "House",
    retrograde: "R",
  },

  form: {
    name: "Name",
    namePlaceholder: "Your name or nickname",
    birthDate: "Date of birth",
    birthTime: "Time of birth",
    birthTimeHint: "You can find it on your birth certificate.",
    timePrecision: "How sure are you of the time?",
    precision: {
      exact: { label: "Exact", hint: "From a certificate or record" },
      approximate: { label: "Approximate", hint: "Within 30 minutes" },
      unknown: { label: "I don't know", hint: "Solar chart, no houses" },
    },
    birthCity: "City of birth",
    cityPlaceholder: "Type the city where you were born",
    timeZone: "time zone",
    houseSystem: "House system",
    placidus: "Placidus",
    wholeSign: "Whole sign",
    goals: "What do you want from 2027?",
    goalsPlaceholder: "For example: change careers, publish a book, take better care of my health...",
    goalsHint: "This helps the reading talk about your actual life.",
    errorExample: "Error example",
    errorMessage: "Enter a date between 1900 and 2026.",
    submit: "Calculate my chart",
    clear: "Clear",
  },

  ui: {
    close: "Close",
    lightMode: "Switch to light mode",
    darkMode: "Switch to dark mode",
    moonPhase: "Moon phase",
    language: "Language",
    fullReading: "Full reading",
  },
};

export type Dictionary = typeof en;
