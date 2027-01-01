import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, IndianRupee, Pencil, Phone, ReceiptText } from "lucide-react";
import { CustomerForm } from "@/components/admin/customer-form";
import { DeletedNotice, DeleteForm, HistoryCard, idParam, PaperLang, param, PendingNotice } from "@/components/admin/parts";
import { PaymentForm } from "@/components/admin/payment-form";
import { SharePdf } from "@/components/admin/share";
import { adminButton, Card, Facts, Nothing, PageTitle, Reveal, RowLink, Stat, Stats, Status } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { requirePage } from "@/lib/admin/auth";
import { bookingsForCustomer } from "@/lib/admin/bookings";
import { getCustomer, ledger } from "@/lib/admin/customers";
import { isLang, type Lang } from "@/lib/admin/i18n";
import { rupees } from "@/lib/admin/money";
import { holdings, ordersForCustomer } from "@/lib/admin/orders";
import { historyOf, pendingFor } from "@/lib/admin/oversight";
import { reminderText } from "@/lib/admin/reminder";
import { billNumber, getSettings } from "@/lib/admin/settings";
import { formatDay, formatRange } from "@/lib/dates";
import { telLink, whatsappTo } from "@/lib/utils";

export const metadata: Metadata = { title: "Customer" };

export default async function CustomerPage({ params, searchParams }: PageProps<"/admin/customers/[id]">) {
  const { biz, t, lang, can } = await requirePage("customers.view");
  const admin = can("admin");
  const money = can("customers.money");
  const id = await idParam(params);
  const c = id ? await getCustomer(biz, id) : null;
  if (!c || (c.deletedAt && !admin)) notFound();
  const see = can("bookings.view");
  const asked = param((await searchParams).in);
  const [entries, bookings, orders, held, settings, pending, history] = await Promise.all([
    money ? ledger(id) : [], see && biz === "decor" ? bookingsForCustomer(id) : [], see && biz === "scaff" ? ordersForCustomer(id) : [], see && biz === "scaff" ? holdings({ customerId: id }) : [],
    getSettings(biz), pendingFor("customer", id), admin ? historyOf("customer", id) : [],
  ]);
  const paper = isLang(asked) ? asked : (settings.billLang as Lang);
  const methods = { cash: t("Cash"), upi: t("UPI"), bank: t("Bank transfer") } as Record<string, string>;

  return (
    <>
      <PageTitle back={{ href: "/admin/customers", label: t("Customers") }} title={c.name} description={c.nameMl} />
      <DeletedNotice type="customer" id={id} at={c.deletedAt} t={t} admin={admin} />
      <PendingNotice requests={pending} t={t} admin={admin} />
      <div className="grid gap-5 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-5">
          {money && (
            <Stats>
              <Stat label={c.balance < 0 ? t("Advance") : t("Balance due")} value={rupees(Math.abs(c.balance))} tone={c.balance > 0 ? "bad" : "good"} hint={c.oldestDue && t("since {date}", { date: formatDay(c.oldestDue) })} />
              <Stat label={t("Total billed")} value={rupees(c.billed)} />
              <Stat label={t("Total paid")} value={rupees(c.received)} hint={c.lastPaid && t("Last paid {date}", { date: formatDay(c.lastPaid) })} />
            </Stats>
          )}
          {!c.deletedAt && can("payments") && <Reveal label={t("Receive payment")} icon={IndianRupee} variant="primary"><PaymentForm customerId={id} due={money ? c.balance : 0} t={t} /></Reveal>}

          {held.length > 0 && (
            <Card title={t("With them now")} flush>
              <div className="divide-y divide-hair">{held.map((h) => <RowLink key={`${h.orderId}-${h.itemId}`} href={`/admin/orders/${h.orderId}`} title={h.item} sub={[h.site, t("Due {date}", { date: formatDay(h.due) })].filter(Boolean).join(" · ")} right={<b className="tabular-nums">{h.held}</b>} />)}</div>
            </Card>
          )}
          {see && (
            <Card title={biz === "decor" ? t("Bookings") : t("Orders")} flush>
              <div className="divide-y divide-hair">
                {bookings.map((b) => <RowLink key={b.id} href={`/admin/bookings/${b.id}`} title={b.title} sub={formatRange(b.start, b.end)} badges={<Status of={b.status} t={t} />} />)}
                {orders.map((o) => <RowLink key={o.id} href={`/admin/orders/${o.id}`} title={`#${o.id} ${o.site}`} sub={formatRange(o.start, o.due)} badges={<Status of={`order.${o.status}`} t={t} />} />)}
              </div>
              {!bookings.length && !orders.length && <Nothing>{t("Nothing yet.")}</Nothing>}
            </Card>
          )}
          {money && (
            <Card title={t("Account")} flush>
              {entries.length ? (
                <ul className="divide-y divide-hair">
                  {[...entries].reverse().map((e) => {
                    const body = (
                      <>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{e.kind === "bill" ? `${t("Bill")} ${billNumber(settings.prefix, Number(e.label))}` : `${t("Payment received")} · ${methods[e.method]}`}</span>
                          <span className="block text-[0.875rem] text-fg-2">{[formatDay(e.date), e.note].filter(Boolean).join(" · ")}</span>
                        </span>
                        <span className="shrink-0 text-right tabular-nums">
                          <b className={e.amount < 0 ? "text-ok" : ""}>{e.amount < 0 ? "− " : ""}{rupees(Math.abs(e.amount))}</b>
                          <span className="block text-[0.8125rem] text-fg-2">{t("Balance")} {rupees(e.balance)}</span>
                        </span>
                      </>
                    );
                    return (
                      <li key={e.key}>
                        {e.kind === "bill" && can("billing.view") ? <Link href={`/admin/bills/${e.id}`} className="flex gap-3 px-4 py-3 hover:bg-page">{body}</Link> : <div className="flex gap-3 px-4 py-3">{body}</div>}
                        {e.kind === "payment" && can("payments") && <div className="px-4 pb-3"><DeleteForm op="payment.delete" id={e.id} label="Delete payment" t={t} asks={!admin} /></div>}
                      </li>
                    );
                  })}
                </ul>
              ) : <Nothing>{t("No bills or payments yet.")}</Nothing>}
            </Card>
          )}
          {admin && <HistoryCard entries={history} t={t} lang={lang} />}
        </div>

        <div className="min-w-0 space-y-3">
          {(c.phone || c.address || c.aliases || c.notes) && (
            <Card>
              <Facts items={[[t("Phone"), c.phone && <a href={telLink(c.phone)} className="inline-flex items-center gap-1.5 underline"><Phone className="size-4" /> {c.phone}</a>], [t("Address"), c.address], [t("Other names"), c.aliases], [t("Notes"), c.notes]]} />
            </Card>
          )}
          {!c.deletedAt && (
            <>
              {can("bookings.create") && <Link href={biz === "decor" ? `/admin/bookings/new?customer=${id}` : `/admin/orders/new?customer=${id}`} className={adminButton({ variant: "secondary", className: "w-full" })}><CalendarPlus className="size-5" /> {biz === "decor" ? t("New booking") : t("New order")}</Link>}
              {can("billing.create") && <Link href={`/admin/bills/new?customer=${id}`} className={adminButton({ variant: "secondary", className: "w-full" })}><ReceiptText className="size-5" /> {t("Make a bill")}</Link>}
              {money && c.balance > 0 && c.phone && <a href={whatsappTo(c.phone, reminderText({ ...settings, billLang: paper }, c))} target="_blank" rel="noopener noreferrer" className={adminButton({ variant: "secondary", className: "w-full" })}><WhatsAppIcon className="size-5" /> {t("Send reminder")}</a>}
              {money && entries.length > 0 && <Card title={t("Account statement")}><PaperLang href={`/admin/customers/${id}`} lang={paper} t={t} /><SharePdf key={paper} url={`/admin/customers/${id}/statement`} name={`statement-${id}`} lang={paper} phone={c.phone} /></Card>}
              {can("bookings.change") && <Reveal label={t("Edit details")} icon={Pencil}><CustomerForm customer={c} asks={!admin} t={t} /></Reveal>}
              {admin && <DeleteForm op="customer.delete" id={id} label="Delete" t={t} asks={false} note="Deleted records are kept and can be restored by an admin." />}
            </>
          )}
        </div>
      </div>
    </>
  );
}
