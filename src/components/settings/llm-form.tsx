"use client";

import { useActionState, useState } from "react";
import { useI18n } from "@/i18n/provider";
import { defaultModel, PROVIDER_IDS, PROVIDERS, type ProviderId } from "@/lib/brain/models.mjs";
import { saveLlm } from "@/lib/settings/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";

export type LlmSettings = {
  provider: ProviderId;
  model: string;
  /** Whether each provider's key is set in .env.local; the key itself never reaches the browser. */
  keys: Record<ProviderId, boolean>;
};

/** The provider and model that write the readings, used in Settings and on the first run. */
export function LlmForm({ settings }: { settings: LlmSettings }) {
  const { t } = useI18n();
  const [state, action, saving] = useActionState(saveLlm, null);
  const [provider, setProvider] = useState(settings.provider);
  // The saved model belongs to the saved provider; switching suggests the other provider's first model
  const [model, setModel] = useState(settings.model);
  // A choice saved elsewhere (the first-run card, another tab) replaces the one on screen; the save message stays
  const [saved, setSaved] = useState(settings);
  if (saved.provider !== settings.provider || saved.model !== settings.model) {
    setSaved(settings);
    setProvider(settings.provider);
    setModel(settings.model);
  }
  const pick = (p: ProviderId) => {
    setProvider(p);
    setModel(p === settings.provider ? settings.model : (defaultModel(p) ?? ""));
  };

  return (
    <form action={action} className="mt-4 space-y-5">
      <input type="hidden" name="provider" value={provider} />
      <div className="space-y-2">
        <span className="eyebrow text-muted">{t.settings.llm.provider}</span>
        <Segmented
          label={t.settings.llm.provider}
          options={PROVIDER_IDS.map((p) => ({ value: p, label: PROVIDERS[p].name }))}
          value={provider}
          onChange={pick}
        />
      </div>
      <Field label={t.settings.llm.model} htmlFor="llm-model" hint={t.settings.llm.modelHint} error={state?.error === "model" ? t.settings.llm.modelInvalid : undefined}>
        <Input
          id="llm-model"
          name="model"
          list="llm-models"
          required
          autoComplete="off"
          spellCheck={false}
          value={model}
          onChange={(e) => setModel(e.target.value)}
          aria-invalid={state?.error === "model"}
        />
        <datalist id="llm-models">
          {PROVIDERS[provider].models.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </Field>
      {/* Write-only: the saved key never comes back to the browser, so the field starts empty every time */}
      <Field
        label={t.settings.llm.apiKey}
        htmlFor="llm-key"
        hint={settings.keys[provider] ? t.settings.llm.keySet : `${t.settings.llm.keyMissing} ${t.settings.llm.keyWhere}`}
        error={state?.error === "key" ? t.settings.llm.keyInvalid : undefined}
      >
        <Input
          key={provider}
          id="llm-key"
          name="apiKey"
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder={settings.keys[provider] ? "••••••••••••" : undefined}
          aria-invalid={state?.error === "key"}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="sm" disabled={saving}>
          {t.settings.llm.save}
        </Button>
        {state?.ok && !saving && (
          <p role="status" className="text-sm italic text-muted">
            {t.settings.llm.saved}
          </p>
        )}
      </div>
    </form>
  );
}
