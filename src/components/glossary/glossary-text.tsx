"use client";

import { createContext, useContext, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { Popover } from "radix-ui";
import { useI18n } from "@/i18n/provider";
import type { GlossaryText as GlossaryContent } from "@/lib/glossary";
import { termFinder, type Piece } from "@/lib/glossary/highlight";
import type { TermId } from "@/lib/glossary/terms";

/*
 * The glossary inside readings: terms get a highlighter stroke and open a short definition with a link to the
 * glossary page. Readings opt in by wrapping their text in <GlossaryText>; everything else stays plain.
 * <GlossaryOff> turns it off below it, for text inside tooltips, popovers and buttons.
 */

type Glossary = { content: GlossaryContent; find: (text: string) => Piece[] };

const GlossaryContext = createContext<Glossary | null>(null);
const OffContext = createContext(false);

/* ---------------- The person's choice, kept in this browser ---------------- */

const KEY = "glossary-highlight";
const CHANGE = "glossary-highlight-change";

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
};
const stored = () => {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
};

/** Whether readings highlight glossary terms (on unless turned off in Settings), and how to change it. */
export function useGlossaryHighlight() {
  // The server cannot read the choice, so it renders the default and the browser corrects it after hydration
  const on = useSyncExternalStore(subscribe, stored, () => true);
  const set = (next: boolean) => {
    try {
      localStorage.setItem(KEY, next ? "on" : "off");
    } catch {
      // Storage can be blocked; the choice then lasts until the page reloads
    }
    window.dispatchEvent(new Event(CHANGE));
  };
  return [on, set] as const;
}

/* ---------------- Provider and scope ---------------- */

/** Gives the app shell's screens the glossary of the interface language. */
export function GlossaryProvider({ content, children }: { content: GlossaryContent; children: ReactNode }) {
  const value = useMemo(() => ({ content, find: termFinder(content) }), [content]);
  return <GlossaryContext value={value}>{children}</GlossaryContext>;
}

/** Text below this never highlights terms: tooltips, popovers and clickable rows, where a nested popover cannot open. */
export function GlossaryOff({ children }: { children: ReactNode }) {
  return <OffContext value={true}>{children}</OffContext>;
}

/** A reading's text with its glossary terms highlighted. */
export function GlossaryText({ children }: { children: string }) {
  const glossary = useContext(GlossaryContext);
  const off = useContext(OffContext);
  const [on] = useGlossaryHighlight();
  if (!glossary || off || !on) return children;
  return glossary.find(children).map((piece, i) =>
    typeof piece === "string" ? piece : <Term key={i} id={piece.term} text={piece.text} content={glossary.content} />,
  );
}

/* ---------------- A highlighted term ---------------- */

const OPEN_DELAY = 200;
const CLOSE_DELAY = 150;

/**
 * Opens on hover with a mouse, on tap with a finger and with Enter or Space from the keyboard. With a mouse
 * the pointer can travel into the card, so its link stays reachable.
 */
function Term({ id, text, content }: { id: TermId; text: string; content: GlossaryContent }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pointer = useRef<string>("");
  const later = (next: boolean, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), delay);
  };
  const hover = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && later(true, OPEN_DELAY),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && later(false, CLOSE_DELAY),
  };
  const term = content.terms[id];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        {...hover}
        onPointerDown={(e) => (pointer.current = e.pointerType)}
        onClick={(e) => {
          // A mouse already opened it by hovering, so a click keeps it open; a tap or a key toggles it
          e.preventDefault();
          clearTimeout(timer.current);
          setOpen((o) => (pointer.current === "mouse" ? true : !o));
          pointer.current = "";
        }}
        className="marker cursor-help rounded-[2px] text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {text}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          {...hover}
          side="top"
          sideOffset={6}
          collisionPadding={12}
          // Focus stays on the term: a hover must not move it, and a keyboard user is already there
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          className="z-50 max-w-72 rounded-md bg-surface-ink px-4 py-3 text-on-surface-ink shadow-card data-[state=open]:animate-rise"
        >
          <GlossaryOff>
            <p className="eyebrow text-[0.6rem] opacity-80">{term.name}</p>
            <p className="mt-1 font-serif leading-snug">{term.short}</p>
            <Link
              href={`/${locale}/glossary#${id}`}
              className="mt-2 inline-block text-sm underline decoration-current/40 underline-offset-4 hover:decoration-current"
            >
              {t.glossary.seeInGlossary}
            </Link>
          </GlossaryOff>
          <Popover.Arrow className="fill-surface-ink" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
