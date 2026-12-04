"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";
import { Notice } from "./notice";

/** Picks a backup file, sends it to the backup route and says what came in. */
export function ImportBackup() {
  const { t } = useI18n();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ kind: "idle" | "importing" } | { kind: "done"; people: number; readings: number } | { kind: "failed" }>({
    kind: "idle",
  });

  const onFile = async (file: File) => {
    setState({ kind: "importing" });
    const res = await fetch("/api/backup", { method: "POST", headers: { "content-type": "application/json" }, body: await file.text() });
    if (!res.ok) return setState({ kind: "failed" });
    const result = (await res.json()) as { people: number; readings: number };
    setState({ kind: "done", ...result });
    router.refresh();
  };

  return (
    <>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void onFile(file);
        }}
      />
      <Button variant="outline" size="sm" disabled={state.kind === "importing"} onClick={() => input.current?.click()}>
        {state.kind === "importing" ? t.settings.data.importing : t.settings.data.import}
      </Button>
      {state.kind === "done" && <Notice className="basis-full">{t.settings.data.imported(state.people, state.readings)}</Notice>}
      {state.kind === "failed" && <Notice tone="warning" className="basis-full">{t.settings.data.importFailed}</Notice>}
    </>
  );
}
