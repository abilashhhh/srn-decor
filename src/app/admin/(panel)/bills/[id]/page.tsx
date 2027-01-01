import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ban, IndianRupee, Pencil } from "lucide-react";
import { ActionForm, Reason, Submit } from "@/components/admin/forms";
import { DeletedNotice, DeleteForm, HistoryCard, idParam, PaperLang, param, PendingNotice } from "@/components/admin/parts";
import { PaymentForm } from "@/components/admin/payment-form";
import { SharePdf } from "@/components/admin/share";
import { adminButton, Card, Facts, Nothing, PageTitle, Reveal, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { getInvoice, lineIn } from "@/lib/admin/billing";
import { isLang, makeT, type Lang } from "@/lib/admin/i18n";
import { rupees } from "@/lib/admin/money";
import { historyOf, pendingFor } from "@/lib/admin/oversight";
import { billNumber, getSettings } from "@/lib/admin/settings";
import { formatDay, formatTimestamp } from "@/lib/dates";

export const metadata: Metadata = { title: "Bill" };

export default async function BillPage({ params, searchParams }: PageProps<"/admin/bills/[id]">) {
  const { biz, t, lang, can } = await requirePage("billing.view");
  const admin = can("admin");
  const id = await idParam(params);
  const found = id ? await getInvoice(biz, id) : null;
  if (!found || (found.invoice.deletedAt && !admin)) notFound();
  const { invoice: v, payments } = found;
  const asked = param((await searchParams).in);
  const [settings, pending, history] = await Promise.all([getSettings(biz), pendingFor("invoice", id), admin ? historyOf("invoice", id) : []]);
  const paper = isLang(asked) ? asked : (settings.billLang as Lang);
  // The bill itself is in the language chosen for it; the page around it stays in the person's own.
  const b = makeT(paper);
  const lines = found.lines.map((l) => lineIn(paper, l));
  const number = billNumber(settings.prefix, v.number);
  const live = v.state !== "deleted" && v.state !== "cancelled";
  const due = v.total - v.paid;
  const methods = { cash: t("Cash"), upi: t("UPI"), bank: t("Bank transfer") } as Record<string, string>;
  const row = (name: string, amount: number) => <div className="flex justify-between gap-4 py-0.5 text-fg-2"><dt>{name}</dt><dd className="tabular-nums">{rupees(amount)}</dd></div>;

  return (
    <>
      <PageTitle back={{ href: "/admin/bills", label: t("Bills") }} title={number} description={<span className="flex flex-wrap items-center gap-2">{v.customer} · {formatDay(v.date)} <Status of={`bill.${v.state}`} t={t} /></span>} />
      <DeletedNotice type="invoice" id={id} at={v.deletedAt} by={v.deletedBy} reason={v.deleteReason} t={t} admin={admin} />
      <PendingNotice requests={pending} t={t} admin={admin} />
      <div className="grid gap-5 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-5">
          <PaperLang href={`/admin/bills/${id}`} lang={paper} t={t} />
          {live && can("billing.create") && <SharePdf key={`${v.total}-${v.paid}-${paper}`} url={`/admin/bills/${id}/pdf`} name={number} lang={paper} phone={v.phone} invoiceId={id} />}
          {v.sharedAt && <p className="text-[0.9375rem] text-fg-2">{t("Shared by {name}, {date}", { name: v.sharedBy ?? "", date: formatTimestamp(v.sharedAt) })}</p>}

          <Card flush>
            <ul className="divide-y divide-hair">
              {lines.map((l, i) => (
                <li key={i} className="flex justify-between gap-4 px-4 py-3">
                  <span className="min-w-0"><span className="block font-medium break-words">{l.description}</span><span className="text-[0.875rem] text-fg-2 tabular-nums">{l.qty} {l.unit} × {rupees(l.rate)}</span></span>
                  <b className="shrink-0 tabular-nums">{rupees(l.amount)}</b>
                </li>
              ))}
            </ul>
            <dl className="border-t border-hair bg-page px-4 py-3">
              {(v.discount > 0 || v.extra > 0 || v.tax > 0) && row(b("Subtotal"), v.subtotal)}
              {v.discount > 0 && row(b("Discount"), -v.discount)}
              {v.extra > 0 && row(v.extraLabel || b("Extra charges"), v.extra)}
              {v.tax > 0 && row(`${b("Tax")} (${v.taxRate}%)`, v.tax)}
              <div className="flex justify-between gap-4 py-1 text-xl font-bold"><dt>{b("Total")}</dt><dd className="tabular-nums">{rupees(v.total)}</dd></div>
              {v.state !== "cancelled" && v.paid > 0 && row(b("Paid"), v.paid)}
              {live && due > 0 && <div className="flex justify-between gap-4 font-bold text-danger"><dt>{b("Balance due")}</dt><dd className="tabular-nums">{rupees(due)}</dd></div>}
            </dl>
          </Card>

          <Card title={t("Payments")} flush>
            {payments.length ? (
              <ul className="divide-y divide-hair">
                {payments.map((p) => (
                  <li key={p.id} className="flex justify-between gap-4 px-4 py-3">
                    <span>{formatDay(p.date)} · {methods[p.method]}<span className="block text-[0.875rem] text-fg-2">{[p.by, p.note].filter(Boolean).join(" · ")}</span></span>
                    <b className="text-ok tabular-nums">{rupees(p.amount)}</b>
                  </li>
                ))}
              </ul>
            ) : <Nothing>{v.paid > 0 ? t("Paid from money the customer gave earlier.") : t("No payment yet.")}</Nothing>}
          </Card>
          {admin && <HistoryCard entries={history} t={t} lang={lang} />}
        </div>

        <div className="min-w-0 space-y-3">
          {live && due > 0 && can("payments") && <Reveal label={t("Receive payment")} icon={IndianRupee} variant="primary"><PaymentForm customerId={v.customerId} invoiceId={id} due={due} t={t} /></Reveal>}
          <Card>
            <Facts
              items={[
                [t("Customer"), can("customers.view") ? <Link href={`/admin/customers/${v.customerId}`} className="underline">{v.customer}</Link> : v.customer], [t("Phone"), v.phone],
                [t("Booking"), v.bookingId && can("bookings.view") ? <Link href={`/admin/bookings/${v.bookingId}`} className="underline">{t("Open")}</Link> : null],
                [t("Order"), v.orderId && can("bookings.view") ? <Link href={`/admin/orders/${v.orderId}`} className="underline">#{v.orderId}</Link> : null],
                [t("Notes"), v.notes], [t("Added by"), v.createdBy],
              ]}
            />
          </Card>
          {can("billing.change") && v.state !== "deleted" && (
            <>
              {live && (
                <>
                  <Link href={`/admin/bills/${id}/edit`} className={adminButton({ variant: "secondary", className: "w-full" })}><Pencil className="size-5" /> {t("Edit bill")}</Link>
                  <Reveal label={t("Cancel bill")} icon={Ban} variant="danger">
                    <ActionForm op="invoice.cancel" values={{ id }}>
                      {!admin && <p className="font-medium text-gold-ink">{t("An admin has to approve this change first.")}</p>}
                      <Reason />
                      <Submit variant="danger">{admin ? t("Cancel bill") : t("Send for approval")}</Submit>
                    </ActionForm>
                  </Reveal>
                </>
              )}
              <DeleteForm op="invoice.delete" id={id} label="Delete bill" t={t} asks={!admin} note="Deleted records are kept and can be restored by an admin." />
            </>
          )}
        </div>
      </div>
    </>
  );
}
