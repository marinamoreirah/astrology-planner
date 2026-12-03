// Astrological vocabulary shared by the UI and (from milestone 1) the engine.
// Display names live in the i18n dictionaries (src/i18n/dictionaries), never here.

export type PlanetId =
  | "sun" | "moon" | "mercury" | "venus" | "mars" | "jupiter" | "saturn"
  | "uranus" | "neptune" | "pluto" | "chiron" | "northNode" | "southNode"
  | "asc" | "mc";

export type SignId =
  | "aries" | "taurus" | "gemini" | "cancer" | "leo" | "virgo"
  | "libra" | "scorpio" | "sagittarius" | "capricorn" | "aquarius" | "pisces";

export type AspectId = "conjunction" | "opposition" | "square" | "trine" | "sextile" | "quincunx";

export const ELEMENTS = ["fire", "earth", "air", "water"] as const;
export type Element = (typeof ELEMENTS)[number];

/** Nature of a transit. Drives the color of every transit across the UI. */
export const NATURES = ["favorable", "tense", "mixed", "eclipse"] as const;
export type Nature = (typeof NATURES)[number];

const VS15 = "\uFE0E"; // variation selector: force text presentation, never emoji

export const PLANET_GLYPHS: Record<PlanetId, string> = {
  sun: "☉",
  moon: "☽",
  mercury: "☿",
  venus: "♀",
  mars: "♂",
  jupiter: "♃",
  saturn: "♄",
  uranus: "♅",
  neptune: "♆",
  pluto: "♇",
  chiron: "⚷",
  northNode: "☊",
  southNode: "☋",
  asc: "AC",
  mc: "MC",
};

export const SIGNS: Record<SignId, { glyph: string; element: Element }> = {
  aries: { glyph: "♈", element: "fire" },
  taurus: { glyph: "♉", element: "earth" },
  gemini: { glyph: "♊", element: "air" },
  cancer: { glyph: "♋", element: "water" },
  leo: { glyph: "♌", element: "fire" },
  virgo: { glyph: "♍", element: "earth" },
  libra: { glyph: "♎", element: "air" },
  scorpio: { glyph: "♏", element: "water" },
  sagittarius: { glyph: "♐", element: "fire" },
  capricorn: { glyph: "♑", element: "earth" },
  aquarius: { glyph: "♒", element: "air" },
  pisces: { glyph: "♓", element: "water" },
};

export const SIGN_ORDER: SignId[] = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];

/** Traditional rulers, the ones annual profections use. Outer planets co-rule in modern practice but do not rule a year. */
export const SIGN_RULER: Record<SignId, PlanetId> = {
  aries: "mars", taurus: "venus", gemini: "mercury", cancer: "moon", leo: "sun", virgo: "mercury",
  libra: "venus", scorpio: "mars", sagittarius: "jupiter", capricorn: "saturn", aquarius: "saturn", pisces: "jupiter",
};

export const ASPECTS: Record<AspectId, { glyph: string; angle: number; nature: Nature }> = {
  conjunction: { glyph: "☌", angle: 0, nature: "mixed" },
  opposition: { glyph: "☍", angle: 180, nature: "tense" },
  square: { glyph: "□", angle: 90, nature: "tense" },
  trine: { glyph: "△", angle: 120, nature: "favorable" },
  sextile: { glyph: "⚹", angle: 60, nature: "favorable" },
  quincunx: { glyph: "⚻", angle: 150, nature: "mixed" },
};

export const PLANET_IDS = Object.keys(PLANET_GLYPHS) as PlanetId[];
export const ASPECT_IDS = Object.keys(ASPECTS) as AspectId[];

export function textGlyph(g: string) {
  return g.length === 1 ? g + VS15 : g;
}

export function signOf(longitude: number): SignId {
  return SIGN_ORDER[Math.floor((((longitude % 360) + 360) % 360) / 30)];
}

/** 123.5 → { deg: 3, min: 30, sign: "leo", label: "3°30′" } */
export function formatDegree(longitude: number) {
  const lon = ((longitude % 360) + 360) % 360;
  const inSign = lon % 30;
  let deg = Math.floor(inSign);
  let min = Math.round((inSign - deg) * 60);
  if (min === 60) {
    deg += 1;
    min = 0;
  }
  return { deg, min, sign: signOf(lon), label: `${deg}°${String(min).padStart(2, "0")}′` };
}
