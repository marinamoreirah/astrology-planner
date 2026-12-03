// Copy for the design system page (English). This file defines the shape; content.pt-BR.ts must match it.
// Lines marked "voice-ignore" quote banned patterns on purpose.

export const designSystemEn = {
  title: "Design system",
  footer: "Design system v0.1 · sample data from a fictional chart",

  hero: {
    eyebrow: "Design system",
    title: ["Astrology", "Planner"],
    tagline: ["Brand, components", "and usage patterns"],
  },

  nav: {
    principles: "Principles",
    color: "Color",
    type: "Type",
    icons: "Icons",
    shape: "Shape & motion",
    primitives: "Primitives",
    astro: "Astro components",
    calendar: "Calendar",
    voice: "Voice",
  },

  principles: {
    title: "An oracle deck",
    intro: "Four ideas guide the visual decisions in the app. When a detail is unclear, come back here.",
    ideas: [
      { t: "Mystic stationery", d: "The app feels like an oracle deck, with peach paper, engraving blue and fine-line illustrations." },
      { t: "2D and vector", d: "Everything is drawn with fine strokes and solid color. The app uses no 3D, glass gradients or photos." },
      {
        t: "Portals and arches",
        d: "The arch frames the most important content on each screen, like the theme of the month or the transit of the day. Each screen has one portal.",
      },
      { t: "Gentle motion", d: "Stars twinkle, portals open and cards rise slowly. Nothing bounces or shakes on screen." },
    ],
    neverTitle: "Never",
    never: [
      "Generic white cards with grey shadows and 8px corners",
      "Purple-to-pink startup gradients, glassmorphism, 3D icons",
      "Metric dashboards, pie charts, KPIs",
      "Productivity-app tone and hype",
    ],
  },

  color: {
    title: "Palette",
    intro:
      "The palette comes from the reference cards: the peach of the paper, the sky blue of the illustrations, night blue and cobalt. Components only use semantic tokens.",
    brandTitle: "Brand colors",
    swatches: {
      paper: { name: "Paper", use: "Main background" },
      cream: { name: "Cream", use: "Surfaces, cards" },
      peach: { name: "Peach", use: "Sunken surface" },
      night: { name: "Night", use: "Text, strokes, dark card" },
      cobalt: { name: "Cobalt", use: "Primary action, highlight" },
      cornflower: { name: "Cornflower", use: "Illustrated backgrounds, ornaments" },
      lavender: { name: "Lavender", use: "Illustration fill" },
      abyss: { name: "Abyss", use: "Dark mode background" },
    },
    natureTitle: "Transit nature (the color code of the app)",
    natures: {
      favorable: { name: "Sage", d: "Trines and sextiles: support and flow." },
      tense: { name: "Terracotta", d: "Squares and oppositions: friction that asks for action." },
      mixed: { name: "Gold", d: "Conjunctions and quincunxes: it depends on the planet." },
      eclipse: { name: "Amethyst", d: "Eclipses and nodes: turning points in a cycle." },
    },
    tintRule:
      "Every tinted surface sits at an OKLab distance of at least 0.06 from the background, so it never blends into the paper. Text on it is always night blue or the color's own ink tone (at least 4.5:1), never the muted violet-grey.",
    elementsTitle: "Elements (sign glyphs)",
    modesTitle: "Light and dark",
    light: { label: "Paper · light", text: "Peach background, night-blue text, cobalt actions. Text contrast 12:1." },
    dark: {
      label: "Night · dark",
      text: "Inspired by the navy oracle card: abyss background, paper text, cornflower actions. Contrast 13:1.",
    },
  },

  type: {
    title: "Two typefaces",
    intro:
      "Titles and labels use a geometric typeface in uppercase, as on the cards. Reading text uses a serif. Astrological glyphs have their own font so they never render as emoji.",
    displayLabel: "Display · Jost",
    displaySamples: ["The sky of 2027", "Transits of the month"],
    labelSample: "Label · watch out",
    displayNote: "Titles: 700, uppercase, 0.08em tracking. Labels: 600, 11–12px, 0.18em tracking. Numbers and dates always use tabular figures.",
    readingLabel: "Reading · Crimson Pro",
    readingSample: {
      before: "Jupiter crosses your Sun between October and April, and you tend to have ",
      em: "more drive",
      after: " to show your work.",
    },
    readingNote: "Body text is 17px with 1.55 line height. Italics mark themes and secondary data. Interpretation text is never set in uppercase.",
    glyphLabel: "Glyphs · Noto Sans Symbols",
    scale: "Type scale: 12 · 14 · 17 · 20 · 24 · 30 · 40 · 60.",
  },

  icons: {
    title: "Fine line, 2D",
    intro: "Ornaments use a 1.25px stroke, round caps and a single color. Each icon has a fixed role in the reading.",
    ornamentsTitle: "Ornaments",
    roles: {
      crystal: { name: "Crystal", use: "Positive impacts" },
      comet: { name: "Comet", use: "Negative impacts" },
      eye: { name: "Eye", use: "Watch out" },
      key: { name: "Key", use: "Opportunities" },
      constellation: { name: "Constellation", use: "Connections with the past" },
      sparkle: { name: "Sparkle", use: "Highlight, intensity" },
    },
    planetsTitle: "Planets and points",
    signsTitle: "Signs",
    aspectsTitle: "Aspects",
    moonTitle: "Moon phases (southern hemisphere) and eclipses",
    hoverNote: "Hover a glyph to see its name.",
  },

  shape: {
    title: "Card, portal, sparkle",
    intro: "The brand rests on three shapes. Motion is slow and stops when the system asks for reduced motion.",
    card: { label: "Oracle card", text: "Concave corners and an inner hairline. The default content surface." },
    portal: { label: "Portal", note: "Arch with a double hairline. It opens from the bottom up on entry." },
    starsNote: "Twinkling star field and corner rays.",
    motion: [
      { name: "Twinkle", d: "3.2s, stars and sparkles, staggered" },
      { name: "Open portal", d: "0.9s, revealed from the bottom up" },
      { name: "Rise", d: "0.7s plus 70ms per item, cards and lists" },
      { name: "Float", d: "5s, the moon and single ornaments" },
    ],
    easingNote: "Default easing: cubic-bezier(0.22, 1, 0.36, 1). Radii: 6 · 12 · 20 · arch.",
  },

  primitives: {
    title: "Building blocks",
    buttonsTitle: "Buttons",
    buttons: { primary: "Primary", ink: "Ink", outline: "Outline", ghost: "Ghost", small: "Small", large: "Large", disabled: "Disabled" },
    badgesTitle: "Badges and tags",
    overlaysTitle: "Tabs, tooltip and modal",
    archedTabs: "Arched tabs",
    tooltipButton: "Hover me (tooltip)",
    modalButton: "Open a reading (modal)",
    formTitle: "Birth details form",
    statesTitle: "States: field error, notices, empty list",
    personCardTitle: "Person card",
  },

  astro: {
    title: "The reading",
    intro:
      "These components carry the interpretation. Every transit follows the same structure: formula, nature, intensity, period, the four reading blocks and the connections with its cycle.",
    fullTitle: "Transit card (full)",
    compactTitle: "Transit card (compact)",
    compactNote: "Used in lists and summaries. It shows the title, the date and the intensity, and opens the full reading in a modal.",
    intensityTitle: "Intensity",
    cycleTitle: "Cycle timeline (Leo–Aquarius eclipses)",
    chartTitle: "Natal chart",
  },

  calendar: {
    title: "From the year down to the day",
    intro:
      "Switch the zoom with the tabs. In the month view, tap a day to open it, or hover to preview. Days with an arch on top are the key days of the month.",
  },

  voice: {
    title: "How an astrologer writes",
    intro:
      "App copy sounds like an experienced astrologer writing to a client she knows. She explains what she sees in the chart, gives dates and suggests what to do. The full guide is in docs/voice.md.",
    rules: [
      {
        t: "Bullets are full sentences",
        d: "Bullets let people scan the reading. Each one holds one idea, with a subject and a verb, in two lines at most.",
        ex: "Deadlines and budgets tend to be planned too optimistically.",
      },
      {
        t: "Context next to the date",
        d: "When the text mentions a moment, it says right there what happens in it. Nobody has to scroll back to the start of the paragraph.",
        ex: "On April 14, Jupiter touches your Sun for the last time, and what you started in October tends to take hold.",
      },
      {
        t: "Tendency, never certainty",
        d: "The astrologer talks about what usually happens. Words like tends to, usually and may leave room for real life.",
        ex: "Irritation and tiredness tend to show up more often.",
      },
      {
        t: "A concrete situation",
        d: "The text describes the situation where the transit shows up, with everyday examples.",
        ex: "If there is a project with your name on it that you keep postponing, start it now.",
      },
      {
        t: "No assumed gender",
        d: "The app does not know the reader's gender. Sentences are written so they work for anyone.",
        ex: "Tiredness and a sense of losing control are common in these days.",
      },
      {
        t: "Technical terms, translated",
        d: "A house, aspect or retrograde always comes with what it means in the person's life.",
        ex: "In your chart Mars sits in the 11th house, so the friction tends to show up in teams and groups.",
      },
    ],
    bannedTitle: "Patterns the app never uses",
    banned: [
      "Corrective framing (“it’s not X, it’s Y”, “less X, more Y”)", // voice-ignore
      "A punchline closing the paragraph",
      "Paired antitheses and rhythm-only triplets",
      "A colon that reveals the conclusion",
      "Titles with a catchy subtitle",
      "Exclamations, emojis, “journey”, “unlock”", // voice-ignore
    ],
    checkerNote: "Run npm run voice to scan the project copy for these patterns.",
  },
};

export type DesignSystemContent = typeof designSystemEn;
