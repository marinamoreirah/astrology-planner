"use client";

import { useI18n } from "@/i18n/provider";
import { Segmented } from "@/components/ui/segmented";
import { useGlossaryHighlight } from "./glossary-text";

/** On or off for the glossary highlight in readings. */
export function GlossaryHighlightToggle() {
  const { t } = useI18n();
  const [on, set] = useGlossaryHighlight();
  return (
    <Segmented
      label={t.settings.glossaryHighlight}
      options={[
        { value: true, label: t.settings.on },
        { value: false, label: t.settings.off },
      ]}
      value={on}
      onChange={set}
    />
  );
}
