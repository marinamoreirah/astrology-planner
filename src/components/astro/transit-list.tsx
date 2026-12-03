"use client";

import { useState, type ReactNode } from "react";
import { useI18n } from "@/i18n/provider";
import type { TransitReading } from "@/lib/astro/types";
import { stagger } from "@/lib/motion";
import { Modal } from "@/components/ui/overlays";
import { NatureBadge } from "@/components/ui/badge";
import { IntensityMeter, TransitCardCompact, TransitDetails } from "./reading";

/** Compact transit cards; each one opens its full reading in a modal. */
export function TransitList({ transits, year }: { transits: TransitReading[]; year?: number }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = transits.find((tr) => tr.id === openId);
  return (
    <>
      <div className="space-y-3">
        {transits.map((tr, i) => (
          <TransitCardCompact key={tr.id} t={tr} year={year} onOpen={() => setOpenId(tr.id)} style={stagger(i)} />
        ))}
      </div>
      {open && <TransitReadingModal transit={open} open onOpenChange={(o) => !o && setOpenId(null)} />}
    </>
  );
}

/** The full reading of a transit in a modal: the modal header names the transit, the body is TransitDetails. */
export function TransitReadingModal({
  transit,
  open,
  onOpenChange,
  trigger,
}: {
  transit: TransitReading;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      trigger={trigger}
      eyebrow={t.reading.transitLine(t.planets[transit.transiting], transit.aspect, t.planets[transit.natal], transit.natalHouse)}
      title={transit.title}
    >
      <div className="mb-5 flex items-center gap-3 md:justify-center">
        <NatureBadge nature={transit.nature} />
        <IntensityMeter value={transit.intensity} nature={transit.nature} />
      </div>
      <TransitDetails t={transit} />
    </Modal>
  );
}
