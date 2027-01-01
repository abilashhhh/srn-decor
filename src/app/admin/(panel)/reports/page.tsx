import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Download, FileSpreadsheet } from "lucide-react";
import { formatIn } from "@/components/admin/calendar";
import { adminButton, Card, Chips, input, label, Nothing, PageTitle, RowLink, Stat, Stats } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import type { K } from "@/lib/admin/i18n";
import { rupees } from "@/lib/admin/money";
import { businesses, bizName } from "@/lib/admin/permissions";
import { report } from "@/lib/admin/reports";
import { addDays, formatDay, formatRange, isIsoDate, today } from "@/lib/dates";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  const { biz, t, lang, can } = await requirePage("reports");
  const sp = await searchParams;
  const now = today();
  const month = now.slice(0, 7);
  const last = addDays(`${month}-01`, -1);
  const from = isIsoDate(sp.from) ? sp.from : `${month}-01`;
  const to = isIsoDate(sp.to) && sp.to >= from ? sp.to : isIsoDate(sp.from) ? from : now;
  const admin = can("admin");
  const all = await Promise.all((admin ? businesses : [biz]).map(async (b) => ({ b, r: await report(b, from, to) })));
  const r = all.find((x) => x.b === biz)!.r;
  const quick = [
    { label: t("Today"), from: now, to: now }, { label: t("This month"), from: `${month}-01`, to: now }, { label: t("Last month"), from: `${last.slice(0, 7)}-01`, to: last }, { label: t("This year"), from: `${now.slice(0, 4)}-01-01`, to: now },
  ];
  const methods = { cash: t("Cash"), upi: t("UPI"), bank: t("Bank transfer") } as Record<string, string>;
  const most = Math.max(1, ...r.daily.map((d) => d.collected));
  const file = (type: string) => `/admin/reports/export?type=${type}&from=${from}&to=${to}`;
  const pair = (name: string, amount: number) => <li key={name} className="flex justify-between gap-4 px-4 py-3"><span>{name}</span><b className="tabular-nums">{rupees(amount)}</b></li>;

  return (
    <>
      <PageTitle
        title={t("Reports")}
        description={formatRange(from, to)}
        actions={<><a href={file("pdf")} className={adminButton({ variant: "secondary" })}><Download className="size-5" /> PDF</a><a href={file("xlsx")} className={adminButton({ variant: "secondary" })}><FileSpreadsheet className="size-5" /> Excel</a></>}
      />
      <Chips label={t("Dates")} items={quick.map((q) => ({ href: `/admin/reports?from=${q.from}&to=${q.to}`, label: q.label, active: q.from === from && q.to === to }))} />
      <Form action="/admin/reports" className="mb-4 grid grid-cols-2 gap-3 rounded-2xl border border-hair bg-surface p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="min-w-0"><span className={label}>{t("From")}</span><input key={from} type="date" name="from" defaultValue={from} className={input} /></label>
        <label className="min-w-0"><span className={label}>{t("Until")}</span><input key={to} type="date" name="to" defaultValue={to} className={input} /></label>
        <button type="submit" className={adminButton({ variant: "secondary", className: "col-span-2 sm:col-span-1" })}>{t("Show")}</button>
      </Form>

      <Stats>
        <Stat label={t("Money collected")} value={rupees(r.collected)} tone="good" />
        <Stat label={t("Bills made")} value={rupees(r.billed)} hint={t("{n} bills", { n: r.bills })} />
        <Stat label={t("Outstanding now")} value={rupees(r.outstandingTotal)} tone="warn" href={can("customers.money") ? "/admin/customers?show=dues" : undefined} />
        <Stat label={t("Wages paid")} value={rupees(r.wages)} />
        <Stat label={t("Expenses")} value={rupees(r.expenses)} hint={`${t("Of these, for stock")} ${rupees(r.stockExpenses)}`} />
        <Stat label={t("Left after wages and expenses")} value={rupees(r.collected - r.wages - r.expenses)} />
        {r.tax > 0 && <Stat label={t("Tax in bills")} value={rupees(r.tax)} />}
      </Stats>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {admin && (
          <Card title={t("Both businesses")} flush>
            <ul className="divide-y divide-hair">
              {all.map(({ b, r: one }) => (
                <li key={b} className="px-4 py-3">
                  <p className="flex justify-between gap-4 font-semibold"><span>{t(bizName[b])}</span><span className="tabular-nums">{rupees(one.collected)}</span></p>
                  <p className="text-[0.875rem] text-fg-2">{t("Wages")} {rupees(one.wages)} · {t("Expenses")} {rupees(one.expenses)} · {t("Outstanding now")} {rupees(one.outstandingTotal)}</p>
                </li>
              ))}
              {pair(t("Together"), all.reduce((n, x) => n + x.r.collected, 0))}
            </ul>
          </Card>
        )}
        <Card title={t("How it was paid")} flush>{r.methods.length ? <ul className="divide-y divide-hair">{r.methods.map((m) => pair(methods[m.name], m.amount))}</ul> : <Nothing>{t("Nothing on these dates.")}</Nothing>}</Card>
        <Card title={t("Expenses")} flush>{r.categories.length ? <ul className="divide-y divide-hair">{r.categories.map((c) => pair(t(c.name as K), c.amount))}</ul> : <Nothing>{t("Nothing on these dates.")}</Nothing>}</Card>
        <Card title={t("Who owes")} flush>
          {r.outstanding.length ? (
            <div className="divide-y divide-hair">{r.outstanding.slice(0, 10).map((o) => <RowLink key={o.id} href={`/admin/customers/${o.id}`} title={o.name} sub={t("since {date}", { date: formatDay(o.since) })} right={<b className="text-danger tabular-nums">{rupees(o.due)}</b>} />)}</div>
          ) : <Nothing>{t("Nobody owes anything")}</Nothing>}
          {r.outstanding.length > 10 && can("customers.money") && <Link href="/admin/customers?show=dues" className="block px-4 py-3 font-semibold text-brand">{t("See all")} ({r.outstanding.length})</Link>}
        </Card>
        {r.monthly.length > 1 && (
          <Card title={t("By month")} flush>
            <ul className="divide-y divide-hair">
              {r.monthly.map((m) => <li key={m.month} className="px-4 py-3"><p className="flex justify-between gap-4 font-semibold"><span>{formatIn(lang, `${m.month}-01`, { month: "long", year: "numeric" })}</span><span className="tabular-nums">{rupees(m.collected)}</span></p><p className="text-[0.875rem] text-fg-2">{t("Wages")} {rupees(m.wages)} · {t("Expenses")} {rupees(m.expenses)}</p></li>)}
            </ul>
          </Card>
        )}
        <Card title={t("Day by day")} flush>
          {r.daily.length ? (
            <ul className="divide-y divide-hair">
              {r.daily.map((d) => (
                <li key={d.date} className="px-4 py-3">
                  <p className="flex justify-between gap-4"><span>{formatDay(d.date)}</span><b className="tabular-nums">{rupees(d.collected)}</b></p>
                  <span aria-hidden className="mt-1 block h-1.5 rounded-full bg-tint"><span className="block h-full rounded-full bg-brand" style={{ width: `${(d.collected / most) * 100}%` }} /></span>
                  {(d.wages > 0 || d.expenses > 0) && <p className="mt-1 text-[0.875rem] text-fg-2">{t("Wages")} {rupees(d.wages)} · {t("Expenses")} {rupees(d.expenses)}</p>}
                </li>
              ))}
            </ul>
          ) : <Nothing>{t("Nothing on these dates.")}</Nothing>}
        </Card>
      </div>
    </>
  );
}
