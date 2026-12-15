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
    name: "Astro Plan",
    tagline: "Your year in the sky, day by day.",
    nav: { people: "People", glossary: "Glossary", settings: "Settings" },
    menu: "Menu",
    closeMenu: "Close the menu",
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
    plansTitle: "Years",
    openYear: "Open the year",
    areas: { chart: "Chart", year: "Year", calendar: "Calendar" },
    planHint: "Transits, Moons and the calendar for the year.",
    planAnother: "Plan another year",
    planAnotherHint: "Pick a year to see its transits, Moons and calendar.",
    planYear: (year: number) => `Plan ${year}`,
    timeNote: {
      exact: "Exact birth time",
      approximate: "Approximate birth time: houses and angles are less reliable.",
      unknown: "Unknown birth time: the chart is drawn for noon and houses are left out.",
    },
  },

  plan: {
    title: (year: number) => `${year} plan`,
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
    profectionStarts: (house: number, lord: PlanetId) => `Your house ${house} year begins, ruled by ${en.planets[lord]}`,
    yearThemeNoTime: "Read from transits alone",
    periods: {
      choose: "Part of the year",
      until: (date: string) => `Until ${date}`,
      from: (date: string) => `From ${date}`,
      line: (house: number, sign: SignId, lord: PlanetId) => `House ${house} · ${en.signs[sign]} · ruled by ${en.planets[lord]}`,
      solarReturn: (date: string, sign: string, angular: PlanetId[]) =>
        `Solar return of ${date}, ${sign} rising${angular.length ? `, with ${new Intl.ListFormat("en").format(angular.map((p) => en.planets[p]))} on the angles` : ""}.`,
      hint: "Each birthday moves the year's theme to the next house of your chart (the annual profection) and opens a new solar return, so the year is read in two parts.",
      /** What each house covers, from the 1st to the 12th */
      houses: [
        "You, your body and the way you start things.",
        "Money, income and what you value.",
        "Studies, siblings, short trips and everyday conversations.",
        "Home, family and your roots.",
        "Creativity, romance, children and pleasure.",
        "Work routine, health and daily habits.",
        "Partnerships, marriage and close collaborators.",
        "Shared resources, intimacy and deep changes.",
        "Long trips, higher studies, beliefs and publishing.",
        "Career, reputation and public goals.",
        "Friends, groups and plans for the future.",
        "Rest, retreat, the unconscious and closing cycles.",
      ],
    },
    progressions: (items: string[]) => `Progressions active this year: ${items.join("; ")}.`,
    noTimeBody: "Without a birth time, the profection and the solar return cannot be cast, so the year is read from the transits to your planets.",
    station: (planet: PlanetId, kind: "retrograde" | "direct") => `${en.planets[planet]} turns ${kind}`,
    ingress: (planet: PlanetId, sign: SignId, retrograde: boolean) =>
      `${en.planets[planet]} ${retrograde ? "moves back into" : "enters"} ${en.signs[sign]}`,
    eclipseLabel: (type: "solar" | "lunar", kind: string) => `${kind[0].toUpperCase()}${kind.slice(1)} ${type} eclipse`,
    keyTransits: "Key transits of the year",
    asTimeline: "Timeline",
    asList: "List",
    noPlan: (year: number) => `No plan for ${year} yet`,
  },

  readings: {
    intro: (count: number) => `${count} ${count === 1 ? "reading is" : "readings are"} still to be written for this plan.`,
    writeAll: "Write the readings",
    progress: (done: number, total: number) => `Writing reading ${done} of ${total}. You can keep reading the plan meanwhile.`,
    failed: (count: number) => `${count === 1 ? "One reading" : `${count} readings`} could not be written. Try again in a moment.`,
    writeOne: "Write this reading",
    rewrite: "Write again",
    rewriting: "Writing again",
    writing: "Writing the reading",
    oneFailed: "The reading could not be written. Try again in a moment.",
    problems: {
      missingKey: "To write readings, add your API key with npm run setup in your terminal.",
      missingModel: "To write readings, pick a model in Settings.",
      unknownProvider: "To write readings, pick a provider in Settings.",
    },
    scope: {
      label: "What to write now",
      base: "Year and months",
      weeks: "Add the weeks",
      days: "Add weeks and days",
      hint: "Weeks and days left out now are written when you open them.",
    },
  },

  glossary: {
    eyebrow: "Glossary",
    title: "The words of the sky",
    intro: "The terms the readings use, explained in a few lines. In a reading, a highlighted term shows its meaning when you point at it or tap it.",
    search: "Search a term",
    sections: "Sections",
    related: "See also",
    seeInGlossary: "See in the glossary",
    empty: (query: string) => `No term matches “${query}”.`,
  },

  onboarding: {
    chooseLanguage: "Choose your language",
  },

  settings: {
    title: "Settings",
    appearance: "Appearance",
    language: "Language",
    theme: "Theme",
    themeHint: "Follows your system until you pick one.",
    glossaryHighlight: "Highlight glossary terms",
    glossaryHighlightHint: "Marks technical words in the readings, with a short definition.",
    on: "On",
    off: "Off",
    llm: {
      title: "Interpretations",
      intro: "Pick the provider, the model and the API key that write the readings. The key is kept in the .env.local file on this computer and never appears in the app.",
      provider: "Provider",
      model: "Model",
      modelHint: "The model id, as your provider writes it.",
      modelInvalid: "Write the model id with letters, digits, dots, dashes or slashes.",
      apiKey: "API key",
      keySet: "A key is saved on this computer. Type a new one to replace it.",
      keyMissing: "No key saved yet. It is stored in the .env.local file on this computer and never shown again.",
      keyInvalid: "Paste the whole key, with no spaces.",
      keyWhere: "Get a key at console.anthropic.com or platform.openai.com. Your provider bills its use.",
      ready: (model: string) => `Readings are written with ${model}.`,
      save: "Save",
      saved: "Saved.",
      welcome: {
        eyebrow: "Before you start",
        title: "Who writes the readings",
        body: "The charts and dates are calculated on this computer. The readings are written by a language model, with your own key. Pick the one you want; you can change it later in Settings.",
      },
    },
    usage: {
      title: "Usage",
      intro: "What the written readings used, day by day. The cost comes from the prices you type below, per million tokens, as your provider bills them.",
      empty: "No reading has been written yet.",
      total: "Total",
      perReading: "Average per reading",
      readings: (count: number) => `${count} ${count === 1 ? "reading" : "readings"}`,
      tokens: (count: string) => `${count} tokens`,
      perDay: "Cost per day",
      tokensPerDay: "Tokens per day",
      inputPrice: "Input, per million tokens",
      outputPrice: "Output, per million tokens",
      pricesHint: "Without prices, the view shows tokens only.",
      pricesInvalid: "Type both prices as numbers, or leave both empty.",
      savePrices: "Save prices",
    },
    data: {
      title: "Your data",
      body: "Everything is stored on this computer. Export a backup file to keep your people, plans and written readings safe, or to move them to another computer.",
      export: "Export",
      import: "Import",
      exportPerson: "Export backup",
      importing: "Importing",
      imported: (people: number, readings: number) =>
        `Imported ${people} ${people === 1 ? "person" : "people"} and ${readings} ${readings === 1 ? "reading" : "readings"}.`,
      importFailed: "This file is not an Astro Plan backup, so nothing was imported.",
      erase: "Delete everything",
      eraseBody:
        "This deletes every person, plan and written reading from this computer, along with the language, the provider, the API keys and the prices. The app opens as on its first run. It cannot be undone, so export a backup first if you may want your people back.",
      eraseConfirm: "Delete everything permanently",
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
    openReading: "Open the reading",
    seeInCalendar: "See in the calendar",
    seeTransitInCalendar: (title: string) => `${title}: see in the calendar`,
  },

  summary: {
    year: "Theme of the year",
    month: "Month summary",
    week: "Week summary",
    keyDates: "Key dates",
    focus: "Lean into",
    avoid: "Avoid",
    missing: {
      year: "The reading of the year is not written yet.",
      month: "This month's summary is not written yet.",
      week: "This week's summary is not written yet.",
    },
    write: { year: "Write the year's reading", month: "Write the month's summary", week: "Write the week's summary" },
  },

  calendar: {
    year: "Year",
    month: "Month",
    week: "Week",
    day: "Day",
    asMonths: "Months",
    today: "Today",
    prev: { year: "Previous year", month: "Previous month", week: "Previous week", day: "Previous day" },
    next: { year: "Next year", month: "Next month", week: "Next week", day: "Next day" },
    openWeek: (range: string) => `Open the week of ${range}`,
    quietWeekday: "No major transits.",
    quietDay: "No major transits for your chart on this day. It is a good day to look after your routine.",
    exactTooltip: (date: string) => `Exact on ${date}`,
    house: (n: number) => `house ${n}`,
    writeWeekDays: "Write a summary for each day",
    writeDay: "Write the day's summary",
    alsoToday: "Also today",
    activeThisMonth: "Key transits active this month",
    lordOfTheYear: "lord of the year",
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
