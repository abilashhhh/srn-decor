import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { adminButton, Badge, List, PageTitle, RowLink } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { listAccounts } from "@/lib/admin/oversight";
import { bizName } from "@/lib/admin/permissions";
import { formatTimestamp } from "@/lib/dates";

export const metadata: Metadata = { title: "Accounts" };

export default async function UsersPage() {
  const { t } = await requirePage("admin");
  const accounts = await listAccounts();
  return (
    <div className="max-w-2xl">
      <PageTitle back={{ href: "/admin/settings", label: t("Settings") }} title={t("Accounts and permissions")} actions={<Link href="/admin/settings/users/new" className={adminButton()}><Plus className="size-5" /> {t("Add account")}</Link>} />
      <List>
        {accounts.map((a) => (
          <RowLink
            key={a.id}
            href={`/admin/settings/users/${a.id}`}
            title={a.name}
            sub={`${a.username}${a.lastLogin ? ` · ${t("Last signed in {date}", { date: formatTimestamp(a.lastLogin) })}` : ""}`}
            badges={<><Badge tone={a.role === "admin" ? "blue" : "neutral"}>{a.role === "admin" ? t("Main Admin") : t("Staff")}</Badge>{a.role !== "admin" && <Badge>{a.business === "both" ? t("Both businesses") : t(bizName[a.business])}</Badge>}{!a.active && <Badge tone="red">{t("Not active")}</Badge>}</>}
          />
        ))}
      </List>
    </div>
  );
}
