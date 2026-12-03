"use client";

import { useI18n } from "@/i18n/provider";
import { removePerson } from "@/lib/people/actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/overlays";

/** "Delete person" with a confirmation step, since deleting cannot be undone. */
export function DeletePerson({ id, name }: { id: string; name: string }) {
  const { t, locale } = useI18n();
  return (
    <Modal
      title={t.person.deleteTitle(name)}
      trigger={
        <Button variant="ghost" size="sm" className="text-tense">
          {t.person.delete}
        </Button>
      }
    >
      <p className="text-muted md:text-center">{t.person.deleteBody}</p>
      <form action={removePerson} className="mt-6 flex justify-center">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="id" value={id} />
        <Button type="submit" variant="ink">
          {t.person.deleteConfirm}
        </Button>
      </form>
    </Modal>
  );
}
