import Link from "next/link";
import { adminButton, EmptyState } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";

export default async function NotFound() {
  const { t } = await requirePage();
  return (
    <EmptyState title={t("This record wasn't found in this business.")} actions={<Link href="/admin" className={adminButton()}>{t("Home")}</Link>}>
      {t("It may belong to the other business. Switch at the top and try again.")}
    </EmptyState>
  );
}
