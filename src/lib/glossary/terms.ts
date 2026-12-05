import type { AspectId, PlanetId } from "@/lib/astro/symbols";

/*
 * The astrological glossary: the terms a reading uses, explained for someone who has never studied astrology.
 * This file holds what does not depend on the language (ids, categories, glyphs, links between terms); the
 * words live in terms.<locale>.ts, which TypeScript keeps complete for every term.
 */

export const GLOSSARY_CATEGORIES = ["chart", "houses", "aspects", "planets", "motion", "moon", "techniques"] as const;
export type GlossaryCategory = (typeof GLOSSARY_CATEGORIES)[number];

type TermShape<K extends string> = {
  category: GlossaryCategory;
  glyph?: { aspect: AspectId } | { planet: PlanetId };
  /** Terms the page links to from this one; only ids of the glossary are accepted. */
  related?: NoInfer<K>[];
};

/** Typed so that `related` can only name terms that exist. */
const defineTerms = <K extends string>(terms: Record<K, TermShape<K>>) => terms;

export const TERMS = defineTerms({
  // The chart
  natalChart: { category: "chart", related: ["sign", "house", "ascendant"] },
  sign: { category: "chart", related: ["house", "ruler"] },
  house: { category: "chart", related: ["house1", "house10", "angles", "houseSystem"] },
  angles: { category: "chart", related: ["ascendant", "descendant", "midheaven", "imumCoeli"] },
  ascendant: { category: "chart", glyph: { planet: "asc" }, related: ["descendant", "angles"] },
  descendant: { category: "chart", related: ["ascendant", "angles"] },
  midheaven: { category: "chart", glyph: { planet: "mc" }, related: ["imumCoeli", "angles"] },
  imumCoeli: { category: "chart", related: ["midheaven", "angles"] },
  ruler: { category: "chart", related: ["sign", "lordOfTheYear"] },
  houseSystem: { category: "chart", related: ["house"] },

  // The twelve houses
  house1: { category: "houses", related: ["house", "ascendant"] },
  house2: { category: "houses", related: ["house"] },
  house3: { category: "houses", related: ["house"] },
  house4: { category: "houses", related: ["house", "imumCoeli"] },
  house5: { category: "houses", related: ["house"] },
  house6: { category: "houses", related: ["house"] },
  house7: { category: "houses", related: ["house", "descendant"] },
  house8: { category: "houses", related: ["house"] },
  house9: { category: "houses", related: ["house"] },
  house10: { category: "houses", related: ["house", "midheaven"] },
  house11: { category: "houses", related: ["house"] },
  house12: { category: "houses", related: ["house"] },

  // Aspects
  aspect: { category: "aspects", related: ["orb", "conjunction", "square", "trine"] },
  conjunction: { category: "aspects", glyph: { aspect: "conjunction" }, related: ["aspect"] },
  opposition: { category: "aspects", glyph: { aspect: "opposition" }, related: ["aspect", "square"] },
  square: { category: "aspects", glyph: { aspect: "square" }, related: ["aspect", "opposition"] },
  trine: { category: "aspects", glyph: { aspect: "trine" }, related: ["aspect", "sextile"] },
  sextile: { category: "aspects", glyph: { aspect: "sextile" }, related: ["aspect", "trine"] },
  quincunx: { category: "aspects", glyph: { aspect: "quincunx" }, related: ["aspect"] },
  orb: { category: "aspects", related: ["aspect", "exactPass"] },

  // Planets and points
  sun: { category: "planets", glyph: { planet: "sun" } },
  moon: { category: "planets", glyph: { planet: "moon" }, related: ["lunation"] },
  mercury: { category: "planets", glyph: { planet: "mercury" } },
  venus: { category: "planets", glyph: { planet: "venus" } },
  mars: { category: "planets", glyph: { planet: "mars" } },
  jupiter: { category: "planets", glyph: { planet: "jupiter" } },
  saturn: { category: "planets", glyph: { planet: "saturn" } },
  uranus: { category: "planets", glyph: { planet: "uranus" } },
  neptune: { category: "planets", glyph: { planet: "neptune" } },
  pluto: { category: "planets", glyph: { planet: "pluto" } },
  chiron: { category: "planets", glyph: { planet: "chiron" } },
  lunarNodes: { category: "planets", glyph: { planet: "northNode" }, related: ["eclipse"] },
  luminaries: { category: "planets", related: ["sun", "moon"] },

  // Movement in the sky
  transit: { category: "motion", related: ["exactPass", "cycle", "orb"] },
  exactPass: { category: "motion", related: ["transit", "retrograde"] },
  retrograde: { category: "motion", related: ["station", "exactPass"] },
  station: { category: "motion", related: ["retrograde"] },
  ingress: { category: "motion", related: ["sign", "retrograde"] },
  cycle: { category: "motion", related: ["transit", "exactPass"] },

  // The Moon and eclipses
  lunation: { category: "moon", related: ["newMoon", "fullMoon", "quarterMoon"] },
  newMoon: { category: "moon", related: ["lunation", "fullMoon"] },
  fullMoon: { category: "moon", related: ["lunation", "newMoon"] },
  quarterMoon: { category: "moon", related: ["lunation"] },
  eclipse: { category: "moon", related: ["lunarNodes", "lunation"] },

  // Techniques
  profection: { category: "techniques", related: ["lordOfTheYear", "house"] },
  lordOfTheYear: { category: "techniques", related: ["profection", "ruler"] },
  solarReturn: { category: "techniques", related: ["profection"] },
  progression: { category: "techniques", related: ["natalChart"] },
});

export type TermId = keyof typeof TERMS;

/** What each language says about a term. */
export type TermText = {
  name: string;
  /** The ways the term appears in a reading (plurals, gender), highlighted there; only unambiguous, technical words. */
  forms: string[];
  /** One sentence for the tooltip. */
  short: string;
  /** Two to four sentences for the glossary page. */
  long: string;
};

export type GlossaryText = {
  categories: Record<GlossaryCategory, { title: string; intro: string }>;
  terms: Record<TermId, TermText>;
};
