import { OracleCard, Portal } from "@/components/ui/card";
import { CornerRays, Crescent, StarField } from "@/components/ornaments/ornaments";
import { type DesignSystemContent } from "../content.en";
import { eyebrowFor, Section } from "./shared";

/* 05 · Arches, portals and motion. */

export function ShapesMotion({ c }: { c: DesignSystemContent }) {
  return (
    <Section id="shape" eyebrow={eyebrowFor(c, "shape")} title={c.shape.title} intro={c.shape.intro}>
      <div className="grid gap-6 md:grid-cols-3">
        <div>
          <OracleCard className="h-56" pad="lg" rays>
            <p className="eyebrow">{c.shape.card.label}</p>
            <p className="mt-3 text-muted">{c.shape.card.text}</p>
          </OracleCard>
          <p className="mt-2 text-sm italic text-muted">.notched + OracleCard</p>
        </div>
        <div>
          <Portal className="h-56 text-primary" innerClassName="flex items-end justify-center pb-6 text-ink">
            <p className="eyebrow">{c.shape.portal.label}</p>
          </Portal>
          <p className="mt-2 text-sm italic text-muted">{c.shape.portal.note}</p>
        </div>
        <div>
          <div className="relative h-56 overflow-hidden rounded-lg bg-surface-ink text-ornament">
            <StarField count={18} seed={11} />
            <CornerRays size={90} className="absolute left-0 top-0 opacity-60" />
            <Crescent size={48} className="absolute bottom-6 right-6 animate-float" />
          </div>
          <p className="mt-2 text-sm italic text-muted">{c.shape.starsNote}</p>
        </div>
      </div>
      <OracleCard className="mt-6">
        <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {c.shape.motion.map((m) => (
            <div key={m.name}>
              <p className="eyebrow">{m.name}</p>
              <p className="mt-1 text-muted">{m.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm italic text-muted">{c.shape.easingNote}</p>
      </OracleCard>
    </Section>
  );
}
