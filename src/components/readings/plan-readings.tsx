"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { ReadingJob } from "@/lib/data";

/*
 * Writing readings from the plan page. The page knows which person and year it shows; cards deep in the
 * tree (a transit in a modal, the day view) use this context to ask for their own reading. After a reading
 * is written the page refreshes, and the server renders it from the database like any stored reading.
 */

type PlanReadings = { personId: string; year: number; canWrite: boolean };

const Context = createContext<PlanReadings | null>(null);

export function PlanReadingsProvider({ value, children }: { value: PlanReadings; children: ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** Posts one job to the readings route; true when the reading was written or already existed. */
export async function writeReading(plan: { personId: string; year: number }, job: ReadingJob) {
  const body = job.kind === "transit" ? { ...plan, kind: job.kind, ref: job.ref } : { ...plan, ...job };
  const res = await fetch("/api/readings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return res.ok;
}

/** Writes one reading for the plan in context, or null outside a plan (the design system). */
export function useWriteReading() {
  const plan = useContext(Context);
  const router = useRouter();
  const [state, setState] = useState<"idle" | "writing" | "failed">("idle");
  if (!plan?.canWrite) return null;
  return {
    state,
    write: async (job: ReadingJob) => {
      setState("writing");
      const ok = await writeReading(plan, job);
      setState(ok ? "idle" : "failed");
      if (ok) router.refresh();
    },
  };
}
