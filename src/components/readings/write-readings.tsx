"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/provider";
import type { Batch, MissingJobs } from "@/lib/readings/kinds";
import { writeChoices } from "@/lib/readings/write-choices";
import type { ProviderProblem } from "@/lib/brain/provider";
import { Button } from "@/components/ui/button";
import { OracleCard } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { Notice } from "@/components/app/notice";
import { Sparkle } from "@/components/ornaments/ornaments";
import { writeReading } from "./plan-readings";

/** Readings written at the same time: fast enough for a batch, gentle enough on provider rate limits. */
const PARALLEL = 3;

/**
 * The plan's missing readings: how many there are, which to write now, and the progress while they are written.
 * The year and its months always go first; the weeks, or the weeks and days, join them when the person asks, and
 * can still be added once the base is written. With nothing missing the card is gone.
 */
export function WriteReadings({
  personId,
  year,
  missing,
  problem,
}: {
  personId: string;
  year: number;
  missing: MissingJobs;
  /** What keeps readings from being written, shown instead of the button; null when they can be written. */
  problem: ProviderProblem | null;
}) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [done, setDone] = useState<number | null>(null);
  const [failed, setFailed] = useState(0);
  const [picked, setPicked] = useState<Batch>("base");

  const choices = writeChoices(missing);
  if (!choices.length) return null;
  // Without a provider the warning stands in for the card, but only while the base is missing: weeks and days
  // left out on purpose should not keep a warning on the page
  if (problem) return missing.base.length ? <Notice tone="warning">{t.readings.problems[problem]}</Notice> : null;

  // The choice picked, or the first one left once it has nothing more to write
  const { scope, jobs } = choices.find((c) => c.scope === picked) ?? choices[0];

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
          {choices.length > 1 && (
            <div className="space-y-2">
              <Segmented
                label={t.readings.scope.label}
                options={choices.map((c) => ({ value: c.scope, label: t.readings.scope[c.scope] }))}
                value={scope}
                onChange={setPicked}
              />
              <p className="text-sm italic text-muted">{t.readings.scope.hint}</p>
            </div>
          )}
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
