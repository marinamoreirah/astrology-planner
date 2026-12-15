import type { ReactNode } from "react";
import { X } from "lucide-react";
import { SectionTitle } from "@/components/ui/card";
import { Sparkle } from "@/components/ornaments/ornaments";
import type { DesignSystemContent } from "../content.en";

/* The design system page's sections, in order, and the frame every section shares. */

/** Section order. The numbers in the section labels follow this list. */
export const SECTIONS = ["principles", "color", "type", "icons", "shape", "primitives", "astro", "calendar", "voice"] as const;
type SectionId = (typeof SECTIONS)[number];

/** "03 · Type" */
function eyebrowFor(c: DesignSystemContent, id: SectionId) {
  return `${String(SECTIONS.indexOf(id) + 1).padStart(2, "0")} · ${c.nav[id]}`;
}

export function Section({ id, c, title, children, intro }: { id: SectionId; c: DesignSystemContent; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <SectionTitle eyebrow={eyebrowFor(c, id)} title={title}>
        {intro}
      </SectionTitle>
      <div className="mt-10">{children}</div>
    </section>
  );
}

export function Sub({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h3 className="eyebrow mb-4 flex items-center gap-2 text-muted">
        <Sparkle size={9} className="text-primary" />
        {title}
      </h3>
      {children}
    </div>
  );
}

/** A list of things the app never does, crossed out. Used for the visual and the voice don'ts. */
export function DontList({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <X aria-hidden className="mt-1 size-3.5 shrink-0" />
          {item}
        </li>
      ))}
    </ul>
  );
}
