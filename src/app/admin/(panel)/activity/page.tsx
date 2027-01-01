import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { LogRow, param } from "@/components/admin/parts";
import { adminButton, EmptyState, input, label, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { activity, peopleInLog, recordHref } from "@/lib/admin/oversight";
import { records, type RecordType } from "@/lib/admin/records";
import { isIsoDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Activity" };
const SIZE = 60;

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  const { biz, t, lang } = await requirePage("admin");
  const sp = await searchParams;
  const filter = { user: param(sp.user), type: param(sp.type), from: isIsoDate(sp.from) ? sp.from : "", to: isIsoDate(sp.to) ? sp.to : "" };
  const [entries, people] = await Promise.all([activity(biz, { ...filter, before: Number(sp.before) || 0 }, SIZE), peopleInLog()]);
  const more = new URLSearchParams(Object.entries({ ...filter, before: String(entries.at(-1)?.id ?? "") }).filter(([, v]) => v));
  return (
    <div className="max-w-3xl">
      <PageTitle title={t("Activity")} description={t("Everything anyone did. It can't be changed or removed.")} />
      <Form action="/admin/activity" className="mb-4 grid grid-cols-2 gap-3 rounded-2xl border border-hair bg-surface p-4">
        <label className="min-w-0"><span className={label}>{t("Who")}</span><select name="user" defaultValue={filter.user} className={input}><option value="">{t("Everyone")}</option>{people.map((p) => <option key={p}>{p}</option>)}</select></label>
        <label className="min-w-0"><span className={label}>{t("What")}</span><select name="type" defaultValue={filter.type} className={input}><option value="">{t("Everything")}</option>{(Object.keys(records) as RecordType[]).map((k) => <option key={k} value={k}>{t(records[k].label)}</option>)}</select></label>
        <label className="min-w-0"><span className={label}>{t("From")}</span><input type="date" name="from" defaultValue={filter.from} className={input} /></label>
        <label className="min-w-0"><span className={label}>{t("Until")}</span><input type="date" name="to" defaultValue={filter.to} className={input} /></label>
        <button type="submit" className={adminButton({ variant: "secondary", className: "col-span-2" })}>{t("Show")}</button>
      </Form>
      {entries.length ? (
        <div className="overflow-hidden rounded-2xl border border-hair bg-surface">{entries.map((e) => <LogRow key={e.id} e={e} t={t} lang={lang} href={recordHref(e.type, e.recordId)} type={records[e.type as RecordType]?.label} />)}</div>
      ) : <EmptyState title={t("Nothing found.")} />}
      {entries.length === SIZE && <Link href={`/admin/activity?${more}`} className={adminButton({ variant: "secondary", className: "mt-4 w-full" })}>{t("Older")}</Link>}
    </div>
  );
}
