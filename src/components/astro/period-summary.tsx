"use client";

import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { PeriodSummary } from "@/lib/astro/types";
import { fmtShort } from "@/lib/format";
import type { ReadingJob } from "@/lib/readings/kinds";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { calendarAt } from "@/lib/routes";
import { OracleCard, Portal } from "@/components/ui/card";
import { Eye, Key } from "@/components/ornaments/ornaments";
import { GlossaryText } from "@/components/glossary/glossary-text";
import { QueryLink } from "@/components/app/query-link";
import { WriteReadingButton } from "@/components/readings/write-reading-button";
import { ReadingBlock } from "./reading";

/**
 * A period's summary: its portal beside the reading. `portal` replaces the default portal (the year's periods);
 * `rewrite` lists the readings behind a written summary, so it can offer to write them again. Before the summary
 * is written, the portal says so and offers `write` instead. With `calendarBase`, each key date opens its day.
 */
export function PeriodSummaryCard({
  s,
  level,
  portal,
  aside,
  rewrite,
  write,
  calendarBase,
}: {
  s?: PeriodSummary;
  level: "year" | "month" | "week";
  portal?: ReactNode;
  /** Shown under the portal, beside the reading on wide screens and after it on a phone. */
  aside?: ReactNode;
  rewrite?: ReadingJob[];
  write?: ReadingJob[];
  calendarBase?: string;
}) {
  const { t } = useI18n();
  return (
    // The reading spans both rows, so the aside sits right under the portal however long the reading is
    <div className="grid gap-6 lg:grid-cols-[minmax(260px,340px)_1fr] lg:grid-rows-[auto_1fr] lg:items-start">
      {portal ?? (
        <div className="relative mx-auto w-full max-w-[340px] text-primary">
          <Portal stars={{ count: 12 }} innerClassName="flex min-h-[340px] flex-col items-center justify-center gap-3">
            <Eye size={30} className="text-ornament" />
            <p className="eyebrow text-muted">{t.summary[level]}</p>
            {s ? (
              <>
                <h3 className="display text-2xl text-ink">{s.title}</h3>
                <p className="font-serif text-xl italic text-primary">{s.theme}</p>
              </>
            ) : (
              <>
                <p className="font-serif italic text-muted">{t.summary.missing[level]}</p>
                {write && <WriteReadingButton jobs={write} label={t.summary.write[level]} />}
              </>
            )}
          </Portal>
        </div>
      )}
      {s && (
        <OracleCard className="animate-rise lg:row-span-2">
          {s.body && (
            <p className="mb-6 text-[1.08rem] leading-relaxed">
              <GlossaryText>{s.body}</GlossaryText>
            </p>
          )}
          {s.keyDates.length > 0 && (
            <>
              <h4 className="eyebrow text-muted">{t.summary.keyDates}</h4>
              <ul className="mt-2 divide-y divide-dashed divide-line">
                {s.keyDates.map((k) => {
                  const line = (
                    <>
                      <span className={cn("size-2 shrink-0 rounded-full", NATURE_STYLES[k.nature].fill)} />
                      <span className="eyebrow w-14 shrink-0 text-[0.64rem] tabular-nums">{fmtShort(t, k.date)}</span>
                      <span className="leading-snug">{k.label}</span>
                    </>
                  );
                  return (
                    <li key={k.date + k.label}>
                      {calendarBase ? (
                        <QueryLink href={calendarAt(calendarBase, "day", k.date)} className="group flex items-center gap-3 py-2 hover:text-primary">
                          {line}
                          <ChevronRight className="ml-auto size-3.5 shrink-0 text-faint group-hover:text-primary" aria-hidden />
                        </QueryLink>
                      ) : (
                        <div className="flex items-center gap-3 py-2">{line}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <ReadingBlock icon={<Key size={15} />} title={t.summary.focus} items={s.focus} tone="text-favorable" />
            <ReadingBlock icon={<Eye size={15} />} title={t.summary.avoid} items={s.avoid} tone="text-tense" />
          </div>
          {rewrite && <WriteReadingButton jobs={rewrite} again className="mt-5" />}
        </OracleCard>
      )}
      {aside && <div className="lg:col-start-1">{aside}</div>}
    </div>
  );
}
