import { ASPECTS, signOf } from "@/lib/astro/symbols";
import type { CycleHit, TransitReading } from "@/lib/astro/types";
import { isoOf } from "@/lib/format";
import type { CycleLink } from "../cycles";
import { monthSpan } from "../dates";
import type { ScoredTransit } from "../year";
import type { ViewContext } from "./context";

/** Dates a transit card links to: its opening and exact passes first, then the eclipses and Moons nearest to it. */
const MAX_CONNECTIONS = 6;

/** A transit as its card shows it: the facts, the dates it connects to, and the written reading once it exists. */
export function transitReading(ctx: ViewContext, { cycle, intensity, links }: ScoredTransit): TransitReading {
  const { f, t, stored, civil } = ctx;
  const exact = cycle.exact.map(civil);
  return {
    id: cycle.id,
    transiting: cycle.transiting,
    aspect: cycle.aspect,
    natal: cycle.natal,
    sign: signOf(cycle.target),
    natalHouse: f.chart.points.find((p) => p.id === cycle.natal)?.house,
    nature: ASPECTS[cycle.aspect].nature,
    intensity,
    start: civil(cycle.start),
    end: civil(cycle.end),
    exact,
    title: t.plan.transitTitle(cycle.transiting, cycle.aspect, cycle.natal),
    // The written parts come from the LLM once the reading exists; until then the card shows the facts
    summary: "",
    positives: [],
    negatives: [],
    attention: [],
    opportunities: [],
    ...stored.transit(cycle.id),
    connections: connections(ctx, exact, links),
  };
}

/** The key transits within orb at some point of each month (1–12), by id, in their order (strongest first). */
export function transitsByMonth(year: number, keyTransits: TransitReading[]): Record<number, string[]> {
  const byMonth: Record<number, string[]> = {};
  for (let m = 1; m <= 12; m++) {
    const { from, until } = monthSpan(year, m);
    byMonth[m] = keyTransits.filter((r) => r.start <= until && r.end >= from).map((r) => r.id);
  }
  return byMonth;
}

/** The dates a transit card links to, in order, each marked past, current or future against the plan's year. */
function connections({ f, t, civil }: ViewContext, exact: string[], links: CycleLink[]): CycleHit[] {
  const [first, last] = [isoOf(f.year, 1, 1), isoOf(f.year, 12, 31)];
  const status = (iso: string): CycleHit["status"] => (iso < first ? "past" : iso > last ? "future" : "current");
  // The pass that anchors the transit: its first exact date in the year, else its next one, else its last
  const anchor = Date.parse(exact.find((d) => status(d) === "current") ?? exact.find((d) => status(d) === "future") ?? exact.at(-1)!);
  const distance = (iso: string) => Math.abs(Date.parse(iso) - anchor);
  return [
    ...links.filter((l) => l.kind === "opening").map((l) => ({ date: civil(l.date), label: t.plan.links.opening })),
    ...exact.map((date, i) => ({ date, label: t.plan.links.pass(i + 1, exact.length) })),
    // Eclipses and Moons fill the remaining places, nearest to the anchor first
    ...links
      .filter((l) => l.kind !== "opening")
      .map((l) => ({ date: civil(l.date), label: l.kind === "eclipse" ? t.plan.links.eclipse : t.plan.links.lunation }))
      .sort((a, b) => distance(a.date) - distance(b.date)),
  ]
    .slice(0, MAX_CONNECTIONS)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((hit) => ({ ...hit, status: status(hit.date) }));
}
