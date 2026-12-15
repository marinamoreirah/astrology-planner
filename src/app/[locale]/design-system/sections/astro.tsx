import { OracleCard } from "@/components/ui/card";
import { CycleTimeline, IntensityMeter, TransitCard } from "@/components/astro/reading";
import { ChartWheel } from "@/components/astro/chart-wheel";
import { PositionsTable } from "@/components/astro/positions-table";
import { NATURES } from "@/lib/astro/symbols";
import { type SampleData } from "@/lib/mock/sample-data";
import { TransitList } from "@/components/astro/transit-list";
import { type DesignSystemContent } from "../content.en";
import { eyebrowFor, Section, Sub } from "./shared";

/* 07 · Transit cards, the chart wheel and the other astrology components. */

export function AstroComponents({ c, sample }: { c: DesignSystemContent; sample: SampleData }) {
  return (
    <Section id="astro" eyebrow={eyebrowFor(c, "astro")} title={c.astro.title} intro={c.astro.intro}>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <Sub title={c.astro.fullTitle}>
          <TransitCard t={sample.byId["jup-sun"]} />
        </Sub>
        <div className="space-y-10">
          <Sub title={c.astro.compactTitle}>
            <TransitList transits={[sample.byId["pluto-mars"], sample.byId["ura-mer"], sample.byId["sat-sun"]]} />
            <p className="mt-3 text-sm italic text-muted">{c.astro.compactNote}</p>
          </Sub>
          <Sub title={c.astro.intensityTitle}>
            <div className="flex flex-wrap gap-5">
              {NATURES.map((n, i) => (
                <IntensityMeter key={n} value={[4, 5, 3, 4][i]} nature={n} />
              ))}
            </div>
          </Sub>
          <Sub title={c.astro.cycleTitle}>
            <OracleCard>
              <CycleTimeline hits={sample.byId["eclipse-aug"].connections} nature="eclipse" />
            </OracleCard>
          </Sub>
        </div>
      </div>
      <Sub title={c.astro.chartTitle} className="mt-14">
        <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
          <OracleCard pad="md" className="flex justify-center">
            <ChartWheel chart={sample.chart} />
          </OracleCard>
          <PositionsTable chart={sample.chart} />
        </div>
      </Sub>
    </Section>
  );
}
