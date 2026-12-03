import type { Nature } from "@/lib/astro/symbols";

/**
 * The only place that maps a transit's nature to Tailwind classes. Every component that colors
 * something by nature reads from here, so a palette change happens in one file.
 * Class names are written out in full so Tailwind can find them.
 */
export const NATURE_STYLES: Record<
  Nature,
  {
    /** Text, icons and strokes */
    text: string;
    /** Solid fill: dots, legend swatches, the current point of a cycle */
    fill: string;
    /** Tinted surface with its border and ink text: badges, medallions */
    tinted: string;
    /** Translucent band over the page background: year timeline */
    band: string;
    /** CSS color for SVG attributes */
    stroke: string;
  }
> = {
  favorable: {
    text: "text-favorable",
    fill: "bg-favorable",
    tinted: "border-favorable/50 bg-favorable-soft text-favorable-ink",
    band: "border-favorable/60 bg-favorable/15",
    stroke: "var(--favorable)",
  },
  tense: {
    text: "text-tense",
    fill: "bg-tense",
    tinted: "border-tense/50 bg-tense-soft text-tense-ink",
    band: "border-tense/60 bg-tense/15",
    stroke: "var(--tense)",
  },
  mixed: {
    text: "text-mixed",
    fill: "bg-mixed",
    tinted: "border-mixed/50 bg-mixed-soft text-mixed-ink",
    band: "border-mixed/60 bg-mixed/15",
    stroke: "var(--mixed)",
  },
  eclipse: {
    text: "text-eclipse",
    fill: "bg-eclipse",
    tinted: "border-eclipse/50 bg-eclipse-soft text-eclipse-ink",
    band: "border-eclipse/60 bg-eclipse/15",
    stroke: "var(--eclipse)",
  },
};
