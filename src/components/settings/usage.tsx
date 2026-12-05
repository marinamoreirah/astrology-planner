"use client";

import { useActionState } from "react";
import { useI18n } from "@/i18n/provider";
import { addDays, fmtShort } from "@/lib/format";
import type { UsageDay } from "@/lib/readings/repository";
import type { Prices } from "@/lib/settings/repository";
import { savePriceSettings } from "@/lib/settings/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Tooltip } from "@/components/ui/overlays";

/*
 * What the written readings used: a bar per day, the total and the average per reading. The cost is the token
 * counts times the prices the person typed, as their provider bills them; with no prices it shows tokens only.
 */

/** The most recent days the chart shows, so the bars stay wide enough to point at. */
const CHART_DAYS = 30;

export function Usage({ days, prices }: { days: UsageDay[]; prices: Prices | null }) {
  const { t, locale } = useI18n();
  const cost = (d: Omit<UsageDay, "day">) => (prices ? (d.inputTokens * prices.input + d.outputTokens * prices.output) / 1e6 : 0);
  const amount = (d: Omit<UsageDay, "day">) => (prices ? cost(d) : d.inputTokens + d.outputTokens);
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "USD", maximumFractionDigits: 4 });
  const count = new Intl.NumberFormat(locale);
  const show = (d: Omit<UsageDay, "day">) => (prices ? money.format(cost(d)) : t.settings.usage.tokens(count.format(Math.round(d.inputTokens + d.outputTokens))));

  const describe = (d: UsageDay) => `${fmtShort(t, d.day, true)}: ${show(d)}, ${t.settings.usage.readings(d.readings)}`;

  const total = days.reduce((s, d) => ({ readings: s.readings + d.readings, inputTokens: s.inputTokens + d.inputTokens, outputTokens: s.outputTokens + d.outputTokens }), {
    readings: 0,
    inputTokens: 0,
    outputTokens: 0,
  });
  const average = { readings: 1, inputTokens: total.inputTokens / (total.readings || 1), outputTokens: total.outputTokens / (total.readings || 1) };
  // The days up to the last one with readings, the quiet ones included as empty places
  const byDay = new Map(days.map((d) => [d.day, d]));
  const last = days.at(-1)?.day;
  const recent = last
    ? Array.from({ length: CHART_DAYS }, (_, i) => addDays(last, i - CHART_DAYS + 1)).map(
        (day) => byDay.get(day) ?? { day, readings: 0, inputTokens: 0, outputTokens: 0 },
      )
    : [];
  const max = Math.max(...recent.map(amount), 0) || 1;

  return (
    <div className="mt-4 space-y-6">
      {days.length === 0 ? (
        <p className="italic text-muted">{t.settings.usage.empty}</p>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="eyebrow text-muted">{t.settings.usage.total}</dt>
              <dd className="mt-1 font-display text-2xl tabular-nums">{show(total)}</dd>
              <dd className="text-sm italic text-muted">{t.settings.usage.readings(total.readings)}</dd>
            </div>
            <div>
              <dt className="eyebrow text-muted">{t.settings.usage.perReading}</dt>
              <dd className="mt-1 font-display text-2xl tabular-nums">{show(average)}</dd>
            </div>
          </dl>
          <figure>
            <figcaption className="eyebrow text-muted">{prices ? t.settings.usage.perDay : t.settings.usage.tokensPerDay}</figcaption>
            <ul className="mt-3 flex h-32 items-end gap-1 border-b border-line">
              {recent.map((d) => (
                <li key={d.day} className="flex h-full min-w-0 flex-1 items-end">
                  {d.readings > 0 && (
                    <Tooltip content={describe(d)}>
                      <button
                        type="button"
                        aria-label={describe(d)}
                        className="w-full rounded-t-sm bg-primary/70 transition-colors hover:bg-primary focus-visible:bg-primary"
                        style={{ height: `${Math.max((amount(d) / max) * 100, 2)}%` }}
                      />
                    </Tooltip>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-1 flex justify-between gap-2 text-xs tabular-nums text-muted">
              <span>{fmtShort(t, recent[0].day)}</span>
              <span>{fmtShort(t, recent.at(-1)!.day)}</span>
            </div>
          </figure>
        </>
      )}
      <PriceForm prices={prices} />
    </div>
  );
}

function PriceForm({ prices }: { prices: Prices | null }) {
  const { t } = useI18n();
  const [state, action, saving] = useActionState(savePriceSettings, null);
  const invalid = state?.error === "prices";
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2">
        {(["input", "output"] as const).map((k) => (
          <Field key={k} label={k === "input" ? t.settings.usage.inputPrice : t.settings.usage.outputPrice} htmlFor={`price-${k}`}>
            <Input id={`price-${k}`} name={k} inputMode="decimal" defaultValue={prices?.[k] ?? ""} aria-invalid={invalid} />
          </Field>
        ))}
      </div>
      {invalid ? (
        <p className="text-sm italic text-tense" role="alert">
          {t.settings.usage.pricesInvalid}
        </p>
      ) : (
        !prices && <p className="text-sm italic text-muted">{t.settings.usage.pricesHint}</p>
      )}
      <Button type="submit" variant="outline" size="sm" disabled={saving}>
        {t.settings.usage.savePrices}
      </Button>
    </form>
  );
}
