"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { ReadingJob } from "@/lib/readings/kinds";
import type { Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/provider";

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

/** Posts one job to the readings route, in the language on screen; true when the reading was written or already existed. */
export async function writeReading(plan: { personId: string; year: number; locale: Locale }, job: ReadingJob, regenerate = false) {
  const body = { ...plan, ...job, regenerate };
  const res = await fetch("/api/readings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return res.ok;
}

/**
 * Writes readings for the plan in context, or null outside a plan (the design system). The jobs run one after
 * another; `regenerate` replaces readings already written. Afterwards the page refreshes to show what was saved,
 * even when one of them failed.
 */
export function useWriteReading() {
  const plan = useContext(Context);
  const { locale } = useI18n();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "writing" | "failed">("idle");
  if (!plan?.canWrite) return null;
  return {
    state,
    write: async (jobs: ReadingJob[], { regenerate = false } = {}) => {
      setState("writing");
      let ok = true;
      for (const job of jobs) ok = (await writeReading({ ...plan, locale }, job, regenerate)) && ok;
      setState(ok ? "idle" : "failed");
      router.refresh();
    },
  };
}
