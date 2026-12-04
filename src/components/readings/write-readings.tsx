"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/provider";
import type { ReadingJob } from "@/lib/data";
import type { ProviderProblem } from "@/lib/brain/provider";
import { Button } from "@/components/ui/button";
import { OracleCard } from "@/components/ui/card";
import { Notice } from "@/components/app/notice";
import { Sparkle } from "@/components/ornaments/ornaments";
import { writeReading } from "./plan-readings";

/** Readings written at the same time: fast enough for a batch, gentle enough on provider rate limits. */
const PARALLEL = 3;

/** The plan's first batch of readings: what is missing, what it costs, and the progress while it is written. */
export function WriteReadings({
  personId,
  year,
  missing,
  provider,
  estimate,
}: {
  personId: string;
  year: number;
  missing: ReadingJob[];
  provider: { ok: true; model: string } | { ok: false; problem: ProviderProblem };
  estimate: number | null;
}) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [done, setDone] = useState<number | null>(null);
  const [failed, setFailed] = useState(0);

  if (!missing.length) return null;
  if (!provider.ok) return <Notice tone="warning">{t.readings.problems[provider.problem]}</Notice>;

  const run = async () => {
    setDone(0);
    setFailed(0);
    const queue = [...missing];
    let errors = 0;
    const worker = async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        if (!(await writeReading({ personId, year }, job))) errors++;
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
          <p className="leading-relaxed">
            {t.readings.intro(missing.length, estimate === null ? null : estimate.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }))}
          </p>
          {failed > 0 && <Notice tone="warning">{t.readings.failed(failed)}</Notice>}
          <Button onClick={run}>
            <Sparkle size={12} /> {t.readings.writeAll}
          </Button>
        </div>
      ) : (
        <div role="status" aria-live="polite" className="space-y-3">
          <p className="leading-relaxed">{t.readings.progress(Math.min(done + 1, missing.length), missing.length)}</p>
          <div className="h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${(done / missing.length) * 100}%` }} />
          </div>
        </div>
      )}
    </OracleCard>
  );
}
