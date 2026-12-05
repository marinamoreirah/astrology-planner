"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/app/empty-state";
import { PageMain } from "@/components/app/page-main";

/** Shown when a person, a plan or any app URL does not exist. Client component only to read the locale. */
export default function NotFound() {
  const { t, locale } = useI18n();
  return (
    <PageMain>
      <EmptyState
        title={t.notFound.title}
        body={t.notFound.body}
        action={
          <Button asChild variant="outline" size="sm">
            <Link href={`/${locale}`}>{t.notFound.back}</Link>
          </Button>
        }
      />
    </PageMain>
  );
}
