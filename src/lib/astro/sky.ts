import { SIGN_ORDER, type SignId } from "./symbols";
import { arc, dayOf, longitudeAt, refine, speedAt, track } from "./search";

/* Events of the sky itself, the same for everyone: planets turning retrograde or direct, and sign changes. */

const STATIONING = ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"] as const;
const INGRESSING = ["mars", "jupiter", "saturn", "uranus", "neptune", "pluto", "northNode"] as const;

export type Station = { body: (typeof STATIONING)[number]; date: Date; kind: "retrograde" | "direct"; longitude: number };

export type Ingress = { body: (typeof INGRESSING)[number]; date: Date; sign: SignId; retrograde: boolean };

/** Moments a planet stands still and changes direction. */
export function stations(start: Date, end: Date): Station[] {
  return STATIONING.flatMap((body) => {
    const t = track(body, start, end);
    const motion = t.longitudes.slice(1).map((lon, i) => arc(lon, t.longitudes[i])); // motion over day i → i+1
    const found: Station[] = [];
    for (let i = 1; i < motion.length; i++) {
      if (Math.sign(motion[i]) === Math.sign(motion[i - 1])) continue;
      // Motion changed sign between the day-long steps that meet at day i, so the station lies in [day i-1, day i+1]
      const date = refine((d) => speedAt(body, d), dayOf(t, i - 1), dayOf(t, i + 1));
      found.push({ body, date, kind: motion[i] < 0 ? "retrograde" : "direct", longitude: longitudeAt(body, date) });
    }
    return found;
  }).sort(byDate);
}

/** Moments a point enters a new sign, including the backward re-entries of a retrograde planet. */
export function ingresses(start: Date, end: Date): Ingress[] {
  return INGRESSING.flatMap((body) => {
    const t = track(body, start, end);
    const found: Ingress[] = [];
    for (let i = 1; i < t.longitudes.length; i++) {
      const from = Math.floor(t.longitudes[i - 1] / 30);
      const to = Math.floor(t.longitudes[i] / 30);
      if (from === to) continue;
      // Moving forward the boundary is the start of the new sign; moving backward it is the start of the old one
      const forward = to === (from + 1) % 12;
      const boundary = (forward ? to : from) * 30;
      const date = refine((d) => arc(longitudeAt(body, d), boundary), dayOf(t, i - 1), dayOf(t, i));
      found.push({ body, date, sign: SIGN_ORDER[to], retrograde: body !== "northNode" && !forward }); // the mean node always moves backwards
    }
    return found;
  }).sort(byDate);
}

const byDate = (a: { date: Date }, b: { date: Date }) => a.date.getTime() - b.date.getTime();
