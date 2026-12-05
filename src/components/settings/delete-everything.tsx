"use client";

import { useTransition } from "react";
import { useI18n } from "@/i18n/provider";
import { eraseEverything } from "@/lib/settings/actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlays";

/** "Delete everything" with a confirmation step, since it cannot be undone. Built like DeletePerson. */
export function DeleteEverything() {
  const { t } = useI18n();
  const [pending, start] = useTransition();
  return (
    <Modal
      title={t.settings.data.erase}
      trigger={
        <Button variant="ghost" size="sm" className="text-tense">
          {t.settings.data.erase}
        </Button>
      }
    >
      <p className="text-muted md:text-center">{t.settings.data.eraseBody}</p>
      <div className="mt-6 flex justify-center">
        <Button
          variant="ink"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await eraseEverything();
              // A full load to the first run: the language is gone, so the proxy picks one and a new root layout opens
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              window.location.assign("/");
            })
          }
        >
          {t.settings.data.eraseConfirm}
        </Button>
      </div>
    </Modal>
  );
}
