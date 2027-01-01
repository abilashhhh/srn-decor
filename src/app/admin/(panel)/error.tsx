"use client";

import { useT } from "@/components/admin/i18n";
import { adminButton, EmptyState } from "@/components/admin/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useT();
  return (
    <EmptyState title={t("This page couldn't be loaded")} actions={<button type="button" onClick={reset} className={adminButton()}>{t("Try again")}</button>}>
      {t("Check your connection and try again. Nothing was lost.")}
    </EmptyState>
  );
}
