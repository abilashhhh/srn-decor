import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ban, FileText, Pencil, Phone, ReceiptText, Truck, Undo2 } from "lucide-react";
import { ActionForm, Reason, Submit } from "@/components/admin/forms";
import { ItemPhoto } from "@/components/admin/item-photo";
import { DispatchForm, ReturnForm } from "@/components/admin/lines";
import { DeletedNotice, DeleteForm, HistoryCard, idParam, PendingNotice } from "@/components/admin/parts";
import { adminButton, Badge, Card, Facts, Nothing, PageTitle, Reveal, RowLink, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { invoicesFor } from "@/lib/admin/billing";
import { listItemsWithStock } from "@/lib/admin/inventory";
import { rupees } from "@/lib/admin/money";
import { getOrder } from "@/lib/admin/orders";
import { historyOf, pendingFor } from "@/lib/admin/oversight";
import { billNumber, getSettings } from "@/lib/admin/settings";
import { formatDay, formatRange, today } from "@/lib/dates";
import { telLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { t, lang, can } = await requirePage("bookings.view", "scaff");
  const admin = can("admin");
  const id = await idParam(params);
  const found = id ? await getOrder(id) : null;
  if (!found || (found.order.deletedAt && !admin)) notFound();
  const { order: o, lines, receipts } = found;
  const [stock, bills, settings, pending, history] = await Promise.all([
    listItemsWithStock("scaff"), can("billing.view") ? invoicesFor("order_id", id) : [], getSettings("scaff"), pendingFor("order", id), admin ? historyOf("order", id) : [],
  ]);
  const free = new Map(stock.map((i) => [i.id, Math.max(0, i.available)]));
  const date = today();
  const open = !o.deletedAt && (o.status === "pending" || o.status === "out");
  const waiting = lines.filter((l) => l.waiting > 0);
  const out = lines.filter((l) => l.held > 0);

  return (
    <>
      <PageTitle
        back={{ href: "/admin/orders", label: t("Orders") }}
        title={<>{o.customer} <span className="font-normal text-fg-2">#{id}</span></>}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {formatRange(o.start, o.due)} <Status of={`order.${o.status}`} t={t} />
            {o.status === "out" && o.due < date && <Badge tone="red">{t("Overdue since {date}", { date: formatDay(o.due) })}</Badge>}
          </span>
        }
      />
      <DeletedNotice type="order" id={id} at={o.deletedAt} t={t} admin={admin} />
      <PendingNotice requests={pending} t={t} admin={admin} />

      <div className="grid gap-5 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-5">
          {open && can("bookings.status") && (
            <div className="space-y-2.5">
              {waiting.length > 0 && (
                <Reveal label={t("Send out")} icon={Truck} variant={out.length ? "secondary" : "primary"}>
                  <DispatchForm key={receipts.length} orderId={id} date={date} lines={waiting.map((l) => ({ itemId: l.itemId, name: l.name, unit: l.unit, max: l.waiting, free: free.get(l.itemId) ?? 0 }))} />
                </Reveal>
              )}
              {out.length > 0 && (
                <Reveal label={t("Take back")} icon={Undo2} variant="primary">
                  <ReturnForm key={receipts.length} op="order.return" id={id} date={date} lines={out.map((l) => ({ itemId: l.itemId, name: l.name, unit: l.unit, max: l.held }))} />
                </Reveal>
              )}
            </div>
          )}

          <Card title={t("Items")} flush>
            <ul className="divide-y divide-hair">
              {lines.map((l) => (
                <li key={l.itemId} className="px-4 py-3">
                  <Link href={`/admin/inventory/${l.itemId}`} className="flex items-center gap-3">
                    <ItemPhoto itemId={l.itemId} version={l.imageVersion} name={l.name} size={44} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold break-words">{l.name}</span>
                      <span className="block text-[0.875rem] text-fg-2">{l.rate > 0 && t("{rate} a day each", { rate: rupees(l.rate) })}</span>
                    </span>
                    <span className="text-right"><b className="block text-lg tabular-nums">{l.held}</b><span className="text-[0.8125rem] text-fg-2">{t("with them")}</span></span>
                  </Link>
                  <p className="mt-2 flex flex-wrap gap-1.5">
                    <Badge>{t("Ordered")} {l.qty}</Badge><Badge tone="gold">{t("Sent")} {l.sent}</Badge><Badge tone="green">{t("Returned")} {l.returned}</Badge>
                    {l.damaged > 0 && <Badge tone="red">{t("Damaged")} {l.damaged}</Badge>}{l.missing > 0 && <Badge tone="red">{t("Missing")} {l.missing}</Badge>}
                  </p>
                </li>
              ))}
            </ul>
          </Card>

          <Card title={t("Trips and receipts")} flush>
            {receipts.length ? (
              <ul className="divide-y divide-hair">
                {receipts.map((r) => (
                  <li key={r.id} className="flex items-start gap-3 px-4 py-3">
                      <FileText className="mt-0.5 size-5 shrink-0 text-brand" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{r.kind === "dispatch" ? t("Sent out") : t("Came back")} · {formatDay(r.date)}</span>
                        <span className="block text-[0.9375rem] break-words text-fg-2">
                          {r.lines.map((l) => `${l.name} × ${l.qty}${l.damaged ? ` (${t("{n} damaged", { n: l.damaged })})` : ""}${l.missing ? ` (${t("{n} missing", { n: l.missing })})` : ""}`).join(", ")}
                        </span>
                        <span className="block text-[0.875rem] text-fg-2">{[r.vehicle, r.note, r.by].filter(Boolean).join(" · ")}</span>
                      </span>
                      <span className="flex shrink-0 flex-col gap-1.5">
                        {(["en", "ml"] as const).map((l) => <a key={l} href={`/admin/receipts/${r.id}/pdf?lang=${l}`} target="_blank" rel="noopener" className={adminButton({ variant: "secondary", size: "sm" })}>{l === "en" ? "English" : "മലയാളം"}</a>)}
                      </span>
                  </li>
                ))}
              </ul>
            ) : <Nothing>{t("Nothing has been sent yet.")}</Nothing>}
          </Card>
          {admin && <HistoryCard entries={history} t={t} lang={lang} />}
        </div>

        <div className="min-w-0 space-y-3">
          <Card>
            <Facts
              items={[
                [t("Customer"), can("customers.view") ? <Link href={`/admin/customers/${o.customerId}`} className="underline">{o.customer}</Link> : o.customer],
                [t("Phone"), o.phone && <a href={telLink(o.phone)} className="inline-flex items-center gap-1.5 underline"><Phone className="size-4" /> {o.phone}</a>],
                [t("Site"), o.site], [t("From"), formatDay(o.start)], [t("Return by"), formatDay(o.due)], [t("Notes"), o.notes], [t("Added by"), o.createdBy],
              ]}
            />
          </Card>
          {bills.length > 0 && (
            <Card title={t("Bills")} flush>
              {bills.map((v) => <RowLink key={v.id} href={`/admin/bills/${v.id}`} title={billNumber(settings.prefix, v.number)} sub={formatDay(v.date)} badges={<Status of={`bill.${v.state}`} t={t} />} right={<b className="tabular-nums">{rupees(v.total)}</b>} />)}
            </Card>
          )}
          {!o.deletedAt && (
            <>
              {can("billing.create") && o.status !== "cancelled" && <Link href={`/admin/bills/new?order=${id}`} className={adminButton({ variant: "secondary", className: "w-full" })}><ReceiptText className="size-5" /> {t("Make a bill")}</Link>}
              {can("bookings.change") && (
                <>
                  {open && <Link href={`/admin/orders/${id}/edit`} className={adminButton({ variant: "secondary", className: "w-full" })}><Pencil className="size-5" /> {t("Edit order")}</Link>}
                  {o.status === "pending" && (
                    <Reveal label={t("Cancel order")} icon={Ban} variant="danger">
                      <ActionForm op="order.cancel" values={{ id }}>
                        {!admin && <p className="font-medium text-gold-ink">{t("An admin has to approve this change first.")}</p>}
                        <Reason />
                        <Submit variant="danger">{admin ? t("Cancel order") : t("Send for approval")}</Submit>
                      </ActionForm>
                    </Reveal>
                  )}
                  {o.held === 0 && <DeleteForm op="order.delete" id={id} label="Delete" t={t} asks={!admin} note="Deleted records are kept and can be restored by an admin." />}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
