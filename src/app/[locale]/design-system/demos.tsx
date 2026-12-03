"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, Tabs, TabsContent, TabsList, TabsTrigger, Tooltip } from "@/components/ui/overlays";
import { TransitCard } from "@/components/astro/reading";
import { useI18n } from "@/i18n/provider";
import { fmtLong, fmtShort } from "@/lib/format";
import type { SampleData } from "@/lib/mock/sample-data";

export function OverlaysDemo({
  sample,
  labels,
}: {
  sample: SampleData;
  labels: { archedTabs: string; tooltipButton: string; drawerButton: string };
}) {
  const { t } = useI18n();
  const eclipse = sample.byId["eclipse-aug"];
  const jupiter = sample.byId["jup-sun"];
  const [open, setOpen] = useState(false);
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
        <Drawer
          open={open}
          onOpenChange={setOpen}
          eyebrow={fmtLong(t, "2027-08-02")}
          title={eclipse.title}
          trigger={
            <Button variant="ink" size="sm">
              {labels.drawerButton}
            </Button>
          }
        >
          <TransitCard t={eclipse} />
        </Drawer>
      </div>
    </div>
  );
}
