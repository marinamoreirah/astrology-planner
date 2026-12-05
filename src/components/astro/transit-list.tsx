"use client";

import { useRef, useState, type ReactNode, type RefObject } from "react";
import { useI18n } from "@/i18n/provider";
import type { TransitReading } from "@/lib/astro/types";
import { stagger } from "@/lib/motion";
import { Modal } from "@/components/ui/overlays";
import { NatureBadge } from "@/components/ui/badge";
import { IntensityMeter, TransitCardCompact, TransitDetails } from "./reading";

/** Compact transit cards (smaller with `dense`); each one opens its full reading in a modal, and with `calendarBase` its day in the calendar. */
export function TransitList({
  transits,
  year,
  calendarBase,
  dense,
}: {
  transits: TransitReading[];
  year?: number;
  calendarBase?: string;
  /** Smaller cards, for a narrow column. */
  dense?: boolean;
}) {
  const reading = useReadingModal(transits);
  return (
    <>
      <div className={dense ? "space-y-2" : "space-y-3"}>
        {transits.map((tr, i) => (
          <TransitCardCompact
            key={tr.id}
            t={tr}
            year={year}
            style={stagger(i)}
            onOpen={() => reading.show(tr)}
            calendarBase={calendarBase}
            dense={dense}
          />
        ))}
      </div>
      {reading.modal}
    </>
  );
}

/**
 * Opens a transit's full reading in a modal and returns focus to whatever opened it. The modal follows the
 * transit by id in `transits`, so a reading written while it is open appears without closing it.
 */
export function useReadingModal(transits: TransitReading[]) {
  // The selected id stays set after closing, so the modal can animate out with its content
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const openedFrom = useRef<HTMLElement | null>(null);
  const selected = transits.find((tr) => tr.id === selectedId);
  return {
    show: (tr: TransitReading) => {
      openedFrom.current = document.activeElement as HTMLElement | null;
      setSelectedId(tr.id);
      setOpen(true);
    },
    modal: selected && <TransitReadingModal transit={selected} open={open} onOpenChange={setOpen} returnFocusTo={openedFrom} />,
  };
}

/** The full reading of a transit in a modal: the modal header names the transit, the body is TransitDetails. */
export function TransitReadingModal({
  transit,
  open,
  onOpenChange,
  trigger,
  returnFocusTo,
}: {
  transit: TransitReading;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  returnFocusTo?: RefObject<HTMLElement | null>;
}) {
  const { t } = useI18n();
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      trigger={trigger}
      returnFocusTo={returnFocusTo}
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
