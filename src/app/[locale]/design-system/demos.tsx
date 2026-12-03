"use client";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger, Tooltip } from "@/components/ui/overlays";
import { TransitReadingModal } from "@/components/astro/transit-list";
import { useI18n } from "@/i18n/provider";
import { fmtShort } from "@/lib/format";
import type { SampleData } from "@/lib/mock/sample-data";

export function OverlaysDemo({
  sample,
  labels,
}: {
  sample: SampleData;
  labels: { archedTabs: string; tooltipButton: string; modalButton: string };
}) {
  const { t } = useI18n();
  const eclipse = sample.byId["eclipse-aug"];
  const jupiter = sample.byId["jup-sun"];
  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-3 text-muted">{labels.archedTabs}</p>
        <Tabs defaultValue="year">
          <TabsList>
            <TabsTrigger value="year">{t.calendar.year}</TabsTrigger>
            <TabsTrigger value="month">{t.calendar.month}</TabsTrigger>
            <TabsTrigger value="week">{t.calendar.week}</TabsTrigger>
          </TabsList>
          {(["year", "month", "week"] as const).map((v) => (
            <TabsContent key={v} value={v}>
              <p className="text-muted">{t.calendar[v]}</p>
            </TabsContent>
          ))}
        </Tabs>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Tooltip content={`${jupiter.title} · ${t.calendar.exactTooltip(fmtShort(t, "2027-04-14"))}`}>
          <Button variant="outline" size="sm">
            {labels.tooltipButton}
          </Button>
        </Tooltip>
        <TransitReadingModal
          transit={eclipse}
          trigger={
            <Button variant="ink" size="sm">
              {labels.modalButton}
            </Button>
          }
        />
      </div>
    </div>
  );
}
