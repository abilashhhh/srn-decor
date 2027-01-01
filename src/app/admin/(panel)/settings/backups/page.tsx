import type { Metadata } from "next";
import { DatabaseBackup, Download, RotateCcw, Upload } from "lucide-react";
import { ActionForm, Field, Reason, Submit, Tick } from "@/components/admin/forms";
import { adminButton, Card, Nothing, PageTitle, Reveal } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { listBackups } from "@/lib/admin/backup";
import type { K, T } from "@/lib/admin/i18n";
import { formatTimestamp } from "@/lib/dates";

export const metadata: Metadata = { title: "Backup and restore" };

const kinds: Record<string, K> = { daily: "Daily backup", manual: "Made by hand", "before-restore": "Made before a restore" };

const Sure = ({ t }: { t: T }) => (
  <>
    <p className="rounded-xl bg-danger-soft px-4 py-3 text-[0.9375rem] text-danger">{t("Both businesses go back to how they were then. Anything entered after that is replaced. A backup of today is made first.")}</p>
    <Reason />
    <Tick name="confirm" label={t("Yes, go back to this backup")} />
    <Submit variant="danger">{t("Restore")}</Submit>
  </>
);

export default async function BackupsPage() {
  const { t } = await requirePage("admin");
  const backups = await listBackups();
  return (
    <div className="max-w-2xl space-y-4">
      <PageTitle back={{ href: "/admin/settings", label: t("Settings") }} title={t("Backup and restore")} description={t("A copy of everything in both businesses is made each day. Photos and passwords are not in it. Download one now and then and keep it somewhere safe.")} />
      <ActionForm op="backup.create"><Submit><DatabaseBackup className="size-5" /> {t("Back up now")}</Submit></ActionForm>
      <Card title={t("Backups")} flush>
        {backups.length ? (
          <ul className="divide-y divide-hair">
            {backups.map((b) => (
              <li key={b.id} className="space-y-2 px-4 py-3">
                <p><b>{formatTimestamp(b.at)}</b><span className="block text-[0.875rem] text-fg-2">{[t(kinds[b.kind] ?? "Made by hand"), `${Math.max(1, Math.round(b.size / 1024))} KB`, t("{n} records", { n: b.rows }), b.by].filter(Boolean).join(" · ")}</span></p>
                <div className="flex flex-wrap gap-2">
                  <a href={`/admin/settings/backups/${b.id}/file`} download className={adminButton({ variant: "secondary" })}><Download className="size-5" /> {t("Download")}</a>
                  <Reveal label={t("Restore")} icon={RotateCcw}><ActionForm op="backup.restore" values={{ backup: b.id }}><Sure t={t} /></ActionForm></Reveal>
                </div>
              </li>
            ))}
          </ul>
        ) : <Nothing>{t("No backups yet.")}</Nothing>}
      </Card>
      <Reveal label={t("Restore from a file")} icon={Upload}><ActionForm op="backup.restore"><Field name="file" type="file" accept=".gz,application/gzip" label={t("Backup file")} /><Sure t={t} /></ActionForm></Reveal>
    </div>
  );
}
