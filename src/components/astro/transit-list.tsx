"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/provider";
import type { TransitReading } from "@/lib/astro/types";
import { stagger } from "@/lib/motion";
import { Drawer } from "@/components/ui/overlays";
import { TransitCard, TransitCardCompact } from "./reading";

/** Compact transit cards; each one opens its full reading in a sheet. */
export function TransitList({ transits, year }: { transits: TransitReading[]; year?: number }) {
  const { t } = useI18n();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = transits.find((tr) => tr.id === openId);
  return (
    <>
      <div className="space-y-3">
        {transits.map((tr, i) => (
          <TransitCardCompact key={tr.id} t={tr} year={year} onOpen={() => setOpenId(tr.id)} style={stagger(i)} />
        ))}
      </div>
      <Drawer open={!!open} onOpenChange={(o) => !o && setOpenId(null)} eyebrow={t.ui.fullReading} title={open?.title ?? ""}>
        {open && <TransitCard t={open} />}
      </Drawer>
    </>
  );
}
