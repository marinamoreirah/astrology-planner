"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/provider";
import type { ReadingJob } from "@/lib/readings/jobs";
import type { ProviderProblem } from "@/lib/brain/provider";
import { Button } from "@/components/ui/button";
import { OracleCard } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { Notice } from "@/components/app/notice";
import { Sparkle } from "@/components/ornaments/ornaments";
import { writeReading } from "./plan-readings";

/** Readings written at the same time: fast enough for a batch, gentle enough on provider rate limits. */
const PARALLEL = 3;

type Scope = "base" | "weeks" | "days";

/**
 * The plan's missing readings: how many there are, which to write now, and the progress while they are written.
 * The year and its months always go; the weeks, or the weeks and days, join them when the person asks.
 */
export function WriteReadings({
  personId,
  year,
  missing,
  problem,
}: {
  personId: string;
  year: number;
  missing: Record<Scope, ReadingJob[]>;
  /** What keeps readings from being written, shown instead of the button; null when they can be written. */
  problem: ProviderProblem | null;
}) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [done, setDone] = useState<number | null>(null);
  const [failed, setFailed] = useState(0);
  const [scope, setScope] = useState<Scope>("base");

  if (!missing.base.length) return null;
  if (problem) return <Notice tone="warning">{t.readings.problems[problem]}</Notice>;

  const jobs = [...missing.base, ...(scope === "base" ? [] : missing.weeks), ...(scope === "days" ? missing.days : [])];

  const run = async () => {
    setDone(0);
    setFailed(0);
    const queue = [...jobs];
    let errors = 0;
    const worker = async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        if (!(await writeReading({ personId, year, locale }, job))) errors++;
        setDone((d) => (d ?? 0) + 1);
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    setFailed(errors);
    setDone(null);
    router.refresh();
  };

  return (
    // OracleCard wraps its children in one box, so the spacing lives on an inner column
    <OracleCard className="animate-rise">
      {done === null ? (
        <div className="flex flex-col items-start gap-5">
          <p className="leading-relaxed">{t.readings.intro(jobs.length)}</p>
          <div className="space-y-2">
            <Segmented
              label={t.readings.scope.label}
              options={(["base", "weeks", "days"] as const).map((v) => ({ value: v, label: t.readings.scope[v] }))}
              value={scope}
              onChange={setScope}
            />
            <p className="text-sm italic text-muted">{t.readings.scope.hint}</p>
          </div>
          {failed > 0 && <Notice tone="warning">{t.readings.failed(failed)}</Notice>}
          <Button onClick={run}>
            <Sparkle size={12} /> {t.readings.writeAll}
          </Button>
        </div>
      ) : (
        <div role="status" aria-live="polite" className="space-y-3">
          <p className="leading-relaxed">{t.readings.progress(Math.min(done + 1, jobs.length), jobs.length)}</p>
          <div className="h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${(done / jobs.length) * 100}%` }} />
          </div>
        </div>
      )}
    </OracleCard>
  );
}
