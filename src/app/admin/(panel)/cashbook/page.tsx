import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { ActionForm, Choose, Field, Money, PayMethod, Submit } from "@/components/admin/forms";
import { DeleteForm } from "@/components/admin/parts";
import { adminButton, Card, Chips, input, label, Nothing, PageTitle, Reveal, Stat, Stats } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import type { K } from "@/lib/admin/i18n";
import { rupees } from "@/lib/admin/money";
import { cashbook, expenseTypes, incomeTypes } from "@/lib/admin/reports";
import { addDays, formatDay, formatRange, isIsoDate, today } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Cashbook" };

export default async function CashbookPage({ searchParams }: PageProps<"/admin/cashbook">) {
  const { biz, t, can } = await requirePage("cash");
  const sp = await searchParams;
  const now = today();
  const admin = can("admin");
  const from = isIsoDate(sp.from) ? sp.from : now;
  const to = isIsoDate(sp.to) && sp.to >= from ? sp.to : from;
  const book = await cashbook(biz, from, to);
  const quick = [
    { label: t("Today"), from: now, to: now }, { label: t("Yesterday"), from: addDays(now, -1), to: addDays(now, -1) }, { label: t("Last 7 days"), from: addDays(now, -6), to: now }, { label: t("This month"), from: `${now.slice(0, 7)}-01`, to: now },
  ];
  const methods = { cash: t("Cash"), upi: t("UPI"), bank: t("Bank transfer") } as Record<string, string>;
  const kinds = { payment: t("Payment received"), cash: "", wage: t("Wages") };
  const entryForm = (direction: "in" | "out", types: readonly K[]) => (
    <ActionForm op="cash.create" values={{ direction }}>
      <div className="grid grid-cols-2 gap-3">
        <Money name="amount" label={t("Amount")} />
        <Field name="date" label={t("Date")} type="date" defaultValue={now} max={now} />
      </div>
      <Choose name="category" label={t("Type")} options={types.map((c) => ({ value: c, label: t(c) }))} />
      <Field name="note" label={direction === "out" ? t("What was it for?") : t("Notes")} />
      <PayMethod />
      <Submit>{t("Save")}</Submit>
    </ActionForm>
  );

  return (
    <>
      <PageTitle title={t("Cashbook")} description={formatRange(from, to)} />
      <div className="mb-4 grid items-start gap-2.5 sm:grid-cols-2">
        <Reveal label={t("Add expense")} icon={Minus} variant="primary">{entryForm("out", expenseTypes)}</Reveal>
        {admin && <Reveal label={t("Add other money in")} icon={Plus}>{entryForm("in", incomeTypes)}</Reveal>}
      </div>
      <Chips label={t("Dates")} items={quick.map((q) => ({ href: `/admin/cashbook?from=${q.from}&to=${q.to}`, label: q.label, active: q.from === from && q.to === to }))} />
      <details className="mb-4 rounded-2xl border border-hair bg-surface">
        <summary className="flex min-h-12 cursor-pointer items-center px-4 font-medium">{t("Choose dates")}</summary>
        <Form action="/admin/cashbook" className="grid grid-cols-2 gap-3 p-4 pt-0">
          <label className="min-w-0"><span className={label}>{t("From")}</span><input key={from} type="date" name="from" defaultValue={from} className={input} /></label>
          <label className="min-w-0"><span className={label}>{t("Until")}</span><input key={to} type="date" name="to" defaultValue={to} className={input} /></label>
          <button type="submit" className={adminButton({ variant: "secondary", className: "col-span-2" })}>{t("Show")}</button>
        </Form>
      </details>
      <Stats>
        <Stat label={t("Before this")} value={rupees(book.opening)} />
        <Stat label={t("Money in")} value={rupees(book.received)} tone="good" />
        <Stat label={t("Money out")} value={rupees(book.spent)} tone="bad" />
        <Stat label={t("In hand after")} value={rupees(book.closing)} hint={Object.entries(book.inHand).filter(([, n]) => n).map(([m, n]) => `${methods[m]} ${rupees(n)}`).join(" · ")} />
      </Stats>
      <Card title={t("Entries")} flush className="mt-4">
        {book.entries.length ? (
          <ul className="divide-y divide-hair">
            {book.entries.map((e) => (
              <li key={e.key} className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold break-words">{e.href && ((e.kind === "wage" && admin) || (e.kind === "payment" && can("customers.view"))) ? <Link href={e.href} className="underline-offset-4 hover:underline">{e.title}</Link> : e.kind === "cash" ? t(e.title as K) : e.title}</p>
                    <p className="text-[0.875rem] break-words text-fg-2">{[formatDay(e.date), kinds[e.kind], methods[e.method], e.note, e.by].filter(Boolean).join(" · ")}</p>
                  </div>
                  <b className={cn("shrink-0 tabular-nums", e.amount > 0 ? "text-ok" : "text-danger")}>{e.amount > 0 ? "+" : "−"} {rupees(Math.abs(e.amount))}</b>
                </div>
                {e.kind === "cash" && <div className="mt-2"><DeleteForm op="cash.delete" id={e.id} label="Delete" t={t} asks={!admin} /></div>}
              </li>
            ))}
          </ul>
        ) : <Nothing>{t("Nothing on these dates.")}</Nothing>}
      </Card>
    </>
  );
}
