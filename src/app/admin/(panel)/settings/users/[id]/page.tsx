import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KeyRound } from "lucide-react";
import { HistoryCard, idParam } from "@/components/admin/parts";
import { AccountForm, ResetPassword } from "@/components/admin/people";
import { Card, PageTitle, Reveal } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { getAccount, historyOf } from "@/lib/admin/oversight";

export const metadata: Metadata = { title: "Account" };

export default async function UserPage({ params }: PageProps<"/admin/settings/users/[id]">) {
  const { user, t, lang } = await requirePage("admin");
  const id = await idParam(params);
  const [account, history] = await Promise.all([id ? getAccount(id) : null, historyOf("user", id)]);
  if (!account) notFound();
  return (
    <div className="max-w-2xl space-y-4">
      <PageTitle back={{ href: "/admin/settings/users", label: t("Accounts and permissions") }} title={account.name} description={account.employee && `${t("Employee")}: ${account.employee}`} />
      <Card><AccountForm key={JSON.stringify(account)} account={account} self={account.id === user.id} /></Card>
      {account.id !== user.id && <Reveal label={t("Reset password")} icon={KeyRound}><ResetPassword id={id} /></Reveal>}
      <HistoryCard entries={history} t={t} lang={lang} />
    </div>
  );
}
