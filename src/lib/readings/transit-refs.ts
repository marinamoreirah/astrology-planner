import type { TransitCycle } from "@/lib/astro/transits";

/*
 * A transit reading is stored under its cycle's id, which ends with the cycle's first day in orb. That day moved
 * for the long cycles the transit search used to cut at its edge (fixed in refactor pass 3), so a reading stored
 * under the older id still belongs to the cycle of the same planets and aspect whose time in orb holds that day.
 */

const DAY_LENGTH = "yyyy-mm-dd".length;
const parts = (ref: string) => ({ cycle: ref.slice(0, -DAY_LENGTH - 1), day: ref.slice(-DAY_LENGTH) });
const isoDay = (d: Date) => d.toISOString().slice(0, DAY_LENGTH);

/** The reference each cycle's reading is stored under: its own id, else an older id of the same cycle among `stored`. */
export function transitRefs(cycles: TransitCycle[], stored: string[]): (id: string) => string {
  const byId = new Map(cycles.map((c) => [c.id, c]));
  return (id) => {
    const cycle = byId.get(id);
    if (!cycle || stored.includes(id)) return id;
    const own = parts(id).cycle;
    const older = stored.find((ref) => {
      const { cycle: name, day } = parts(ref);
      return name === own && day >= isoDay(cycle.start) && day <= isoDay(cycle.end);
    });
    return older ?? id;
  };
}
