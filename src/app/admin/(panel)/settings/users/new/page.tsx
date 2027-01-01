import type { Metadata } from "next";
import { AccountForm } from "@/components/admin/people";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add account" };

export default async function NewUserPage() {
  const { t } = await requirePage("admin");
  return (
    <div className="max-w-2xl">
      <PageTitle back={{ href: "/admin/settings/users", label: t("Accounts and permissions") }} title={t("Add account")} description={t("For someone in your employee list, open their page and choose Enable portal access.")} />
      <Card><AccountForm /></Card>
    </div>
  );
}
