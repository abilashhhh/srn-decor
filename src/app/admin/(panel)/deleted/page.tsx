import type { Metadata } from "next";
import { ActionForm, Submit } from "@/components/admin/forms";
import { Changes, param } from "@/components/admin/parts";
import { Badge, Card, Chips, EmptyState, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { deletedRecords } from "@/lib/admin/oversight";
import { records } from "@/lib/admin/records";
import { formatTimestamp } from "@/lib/dates";

export const metadata: Metadata = { title: "Deleted records" };

export default async function DeletedPage({ searchParams }: PageProps<"/admin/deleted">) {
  const { biz, t, lang } = await requirePage("admin");
  const all = await deletedRecords(biz);
  const types = [...new Set(all.map((d) => d.type))];
  const asked = param((await searchParams).type);
  const type = types.find((x) => x === asked);
  const shown = type ? all.filter((d) => d.type === type) : all;
  return (
    <div className="max-w-3xl">
      <PageTitle title={t("Deleted records")} description={t("Nothing is ever removed for good. Restore puts a record back.")} />
      {types.length > 1 && <Chips label={t("Type")} items={[{ href: "/admin/deleted", label: t("All"), active: !type }, ...types.map((x) => ({ href: `/admin/deleted?type=${x}`, label: t(records[x].label), active: x === type }))]} />}
      {shown.length ? (
        <ul className="space-y-3">
          {shown.map((d) => (
            <li key={`${d.type}-${d.id}`}>
              <Card>
                <div className="flex flex-wrap items-center gap-2"><Badge tone="solid">{t("DELETED")}</Badge><Badge>{t(records[d.type].label)}</Badge></div>
                <p className="mt-2 text-lg font-bold break-words">{d.label}</p>
                <p className="text-[0.9375rem] text-fg-2">{t("Deleted by {name}, {date}", { name: d.by, date: formatTimestamp(d.at) })}</p>
                {d.reason && <p className="mt-1">“{d.reason}”</p>}
                {d.snapshot && (
                  <details className="mt-2"><summary className="flex min-h-11 cursor-pointer items-center font-semibold text-brand">{t("Details")}</summary><Changes before={d.snapshot} after={null} lang={lang} t={t} /></details>
                )}
                <ActionForm op={`${d.type}.restore`} values={{ id: d.id }} className="mt-3"><Submit variant="secondary">{t("Restore")}</Submit></ActionForm>
              </Card>
            </li>
          ))}
        </ul>
      ) : <EmptyState title={t("Nothing has been deleted")} />}
    </div>
  );
}
