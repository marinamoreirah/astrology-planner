"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { ReadingJob } from "@/lib/readings/kinds";
import { Button } from "@/components/ui/button";
import { Sparkle } from "@/components/ornaments/ornaments";
import { useWriteReading } from "./plan-readings";

/**
 * Inside a plan, writes the readings in `jobs`, or writes them again when `again`. Outside a plan, as in the
 * design system, it renders nothing. While a reading is written again, the current text stays on screen until
 * the new one is saved.
 */
export function WriteReadingButton({
  jobs,
  again = false,
  label: idle,
  quiet = false,
  className,
}: {
  jobs: ReadingJob[];
  again?: boolean;
  /** Names what the button writes ("the week's summary"); a single transit reading is the default. */
  label?: string;
  /** Without a border, for buttons repeated down a list. */
  quiet?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const writer = useWriteReading();
  if (!writer) return null;
  const writing = writer.state === "writing";
  const label = again ? { idle: t.readings.rewrite, busy: t.readings.rewriting } : { idle: idle ?? t.readings.writeOne, busy: t.readings.writing };
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Button variant={again || quiet ? "ghost" : "outline"} size="sm" disabled={writing} onClick={() => writer.write(jobs, { regenerate: again })}>
        <Sparkle size={11} className={writing ? "animate-spin-slow" : undefined} />
        {writing ? label.busy : label.idle}
      </Button>
      {writer.state === "failed" && <p className="text-sm text-tense">{t.readings.oneFailed}</p>}
    </div>
  );
}
