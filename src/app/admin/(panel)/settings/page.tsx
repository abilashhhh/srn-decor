import type { Metadata } from "next";
import { DatabaseBackup, KeyRound, Store, UserCog } from "lucide-react";
import { savePrefs } from "@/app/admin/actions";
import { ActionForm, MyPasswordForm, Submit } from "@/components/admin/forms";
import { Card, Facts, List, PageTitle, Reveal, RowLink } from "@/components/admin/ui";
import { ThemeButton } from "@/components/ui/theme";
import { requirePage } from "@/lib/admin/auth";
import { hasSampleData } from "@/lib/admin/sample-data";
import { bizName, fontSizes } from "@/lib/admin/permissions";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };

const choice = (on: boolean) => cn("min-h-12 cursor-pointer rounded-xl border px-3 font-semibold", on ? "border-brand bg-brand text-on-brand" : "border-edge/60 bg-surface hover:border-brand");
const sample = { s: "text-[14px]", m: "text-[16px]", l: "text-[18px]", xl: "text-[21px]" };

export default async function SettingsPage() {
  const { user, biz, t, can } = await requirePage();
  const samples = can("admin") && (await hasSampleData(biz));
  return (
    <div className="max-w-2xl space-y-4">
      <PageTitle title={t("Settings")} />
      <Card title={t("Language")}>
        <form action={savePrefs} className="grid grid-cols-2 gap-2">
          {(["en", "ml"] as const).map((l) => <button key={l} name="lang" value={l} lang={l} aria-pressed={user.lang === l} className={choice(user.lang === l)}>{l === "en" ? "English" : "മലയാളം"}</button>)}
        </form>
      </Card>
      <Card title={t("Text size")}>
        <form action={savePrefs} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {fontSizes.map((f) => <button key={f.value} name="fontSize" value={f.value} aria-pressed={user.fontSize === f.value} className={cn(choice(user.fontSize === f.value), sample[f.value])}>{t(f.label)}</button>)}
        </form>
      </Card>
      <Card><div className="flex items-center justify-between gap-4"><span className="font-semibold">{t("Light or dark")}</span><ThemeButton label={t("Light or dark")} className="border border-hair" /></div></Card>
      {can("admin") && (
        <List>
          <RowLink href="/admin/settings/business" lead={<Store className="size-6 text-brand" />} title={t("Business details")} sub={`${t(bizName[biz])}: ${t("logo, address, bill number, tax")}`} />
          <RowLink href="/admin/settings/users" lead={<UserCog className="size-6 text-brand" />} title={t("Accounts and permissions")} sub={t("Who can sign in, and what they may do")} />
          <RowLink href="/admin/settings/backups" lead={<DatabaseBackup className="size-6 text-brand" />} title={t("Backup and restore")} sub={t("A copy is made every day")} />
        </List>
      )}
      {can("admin") && (biz === "decor" || samples) && (
        <Card title={t("Sample data")}>
          <p className="mb-3 text-fg-2">{t("A few made-up records for trying things out. Your own records are not touched.")}</p>
          <ActionForm key={String(samples)} op={samples ? "sample.remove" : "sample.add"}><Submit variant="secondary">{samples ? t("Remove sample data") : t("Add sample data")}</Submit></ActionForm>
        </Card>
      )}
      <Card title={t("My account")}>
        <Facts items={[[t("Name"), user.name], [t("Username"), user.username], [t("Role"), user.role === "admin" ? t("Main Admin") : t("Staff")]]} />
        <div className="mt-4"><Reveal label={t("Change password")} icon={KeyRound}><MyPasswordForm /></Reveal></div>
      </Card>
    </div>
  );
}
