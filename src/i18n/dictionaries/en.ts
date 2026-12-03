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
    nav: { people: "People", settings: "Settings" },
  },

  notFound: {
    title: "Nothing here",
    body: "This page does not exist, or the person or plan was removed.",
    back: "Back to people",
  },

  people: {
    title: "People",
    intro: "Each person has a natal chart and one plan per year.",
    add: "Add a person",
    empty: {
      title: "No one here yet",
      body: "Add the first person with their date, time and city of birth to calculate the chart.",
    },
    born: (date: string, city: string) => `Born ${date} in ${city}`,
    plansCount: (n: number) => (n === 1 ? "1 plan" : `${n} plans`),
  },

  person: {
    newTitle: "New person",
    editTitle: "Edit person",
    edit: "Edit",
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    delete: "Delete person",
    deleteTitle: (name: string) => `Delete ${name}?`,
    deleteBody: "Their birth details and plans will be removed from this computer. This cannot be undone.",
    deleteConfirm: "Delete",
    chartTitle: "Natal chart",
    plansTitle: "Plans",
    openPlan: "Open plan",
    planHint: "Transits, Moons and the calendar for the year.",
    timeNote: {
      exact: "Exact birth time",
      approximate: "Approximate birth time: houses and angles are less reliable.",
      unknown: "Unknown birth time: the chart is drawn for noon and houses are left out.",
    },
  },

  plan: {
    title: (year: number) => `${year} plan`,
    factsNotice: "The dates, intensities and cycles below are calculated from this chart. The written readings arrive in the next stage.",
    /** "Saturn opposite your Sun" */
    transitTitle: (transiting: PlanetId, aspect: AspectId, natal: PlanetId) =>
      `${en.planets[transiting]} ${ASPECT_VERB[aspect]} your ${en.planets[natal]}`,
    touches: (natal: PlanetId) => `On your natal ${en.planets[natal]}`,
    links: {
      opening: "Conjunction that opened this cycle",
      pass: (n: number, total: number) => `Pass ${n} of ${total}`,
      eclipse: "Eclipse on the same axis",
      lunation: "Moon on the same degree",
    },
    yearTheme: (house: number, lord: PlanetId) => `House ${house} year, ruled by ${en.planets[lord]}`,
    yearThemeNoTime: "Read from transits alone",
    solarReturn: (date: string, sign: string, angular: PlanetId[]) =>
      `Your solar return falls on ${date}, with ${sign} rising.${angular.length ? ` On the angles: ${new Intl.ListFormat("en").format(angular.map((p) => en.planets[p]))}.` : ""}`,
    progressions: (items: string[]) => `Progressions active this year: ${items.join("; ")}.`,
    noTimeBody: "Without a birth time, the profection and the solar return cannot be cast, so the year is read from the transits to your planets.",
    station: (planet: PlanetId, kind: "retrograde" | "direct") => `${en.planets[planet]} turns ${kind}`,
    ingress: (planet: PlanetId, sign: SignId, retrograde: boolean) =>
      `${en.planets[planet]} ${retrograde ? "moves back into" : "enters"} ${en.signs[sign]}`,
    eclipseLabel: (type: "solar" | "lunar", kind: string) => `${kind[0].toUpperCase()}${kind.slice(1)} ${type} eclipse`,
    keyTransits: "Key transits of the year",
    calendar: "Calendar",
    back: (name: string) => `Back to ${name}`,
  },

  settings: {
    title: "Settings",
    appearance: "Appearance",
    language: "Language",
    theme: "Theme",
    themeHint: "Follows your system until you pick one.",
    llm: {
      title: "Interpretations",
      provider: (name: string) => `Provider: ${name}`,
      keySet: "API key configured.",
      keyMissing: "No API key yet. Readings need one from milestone 3.",
      howTo: "To change it, run npm run setup in your terminal. The key is never shown in the app.",
    },
    data: {
      title: "Your data",
      body: "Everything is stored on this computer. Export and import as a file arrive in a later milestone.",
      export: "Export",
      import: "Import",
    },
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
    year: "Theme of the year",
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
    houseSystem: "How to divide the houses",
    houseSystemHint: "Houses split the chart into 12 areas of life, like work, home and relationships. If you are not sure, keep the recommended one.",
    houseSystems: {
      placidus: {
        label: "Placidus (recommended)",
        hint: "The method most astrologers use today. House sizes vary with the place and time of birth.",
      },
      wholeSign: {
        label: "Whole sign",
        hint: "The oldest method: each sign is one whole house. A good choice when the birth time is uncertain.",
      },
    },
    goals: "What do you want from 2027?",
    goalsPlaceholder: "For example: change careers, publish a book, take better care of my health...",
    goalsHint: "This helps the reading talk about your actual life.",
    errorMessage: "Enter a date between 1900 and today.",
    errors: {
      nameRequired: "Enter a name.",
      dateInvalid: "Enter a valid date.",
      dateRange: "Enter a date between 1900 and today.",
      timeRequired: "Enter the birth time, or mark that you don't know it.",
      cityRequired: "Choose the city from the list.",
    },
    submit: "Calculate my chart",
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
