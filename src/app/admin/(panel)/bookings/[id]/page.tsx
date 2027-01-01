import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ban, Check, Pencil, Phone, ReceiptText, Truck } from "lucide-react";
import { ActionForm, Reason, Submit } from "@/components/admin/forms";
import { ItemPhoto } from "@/components/admin/item-photo";
import { ReturnForm } from "@/components/admin/lines";
import { DeletedNotice, DeleteForm, HistoryCard, idParam, PendingNotice } from "@/components/admin/parts";
import { adminButton, Badge, Card, Facts, PageTitle, Reveal, RowLink, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { invoicesFor } from "@/lib/admin/billing";
import { getBooking } from "@/lib/admin/bookings";
import { rupees } from "@/lib/admin/money";
import { historyOf, pendingFor } from "@/lib/admin/oversight";
import { billNumber, getSettings } from "@/lib/admin/settings";
import { formatDay, formatRange, formatTimestamp, today } from "@/lib/dates";
import { cn, telLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Booking" };

const steps = [
  { key: "reserved", label: "Reserved" },
  { key: "out", label: "Sent out" },
  { key: "returned", label: "Returned" },
] as const;

export default async function BookingPage({ params }: PageProps<"/admin/bookings/[id]">) {
  const { t, lang, can } = await requirePage("bookings.view", "decor");
  const admin = can("admin");
  const id = await idParam(params);
  const found = id ? await getBooking(id) : null;
  if (!found || (found.booking.deletedAt && !admin)) notFound();
  const { booking: b, lines } = found;
  const [bills, settings, pending, history] = await Promise.all([
    can("billing.view") ? invoicesFor("booking_id", id) : [], getSettings("decor"), pendingFor("booking", id), admin ? historyOf("booking", id) : [],
  ]);
  const date = today();
  const step = steps.findIndex((s) => s.key === b.status);
  const live = !b.deletedAt;

  return (
    <>
      <PageTitle
        back={{ href: "/admin/bookings", label: t("Bookings") }}
        title={b.title}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {formatRange(b.start, b.end)} <Status of={b.status} t={t} />
            {b.status === "out" && b.end < date && <Badge tone="red">{t("Overdue since {date}", { date: formatDay(b.end) })}</Badge>}
          </span>
        }
      />
      <DeletedNotice type="booking" id={id} at={b.deletedAt} t={t} admin={admin} />
      <PendingNotice requests={pending} t={t} admin={admin} />

      {b.status !== "cancelled" && (
        <ol className="mb-5 grid grid-cols-3 gap-2" aria-label={t("Progress")}>
          {steps.map((s, i) => (
            <li key={s.key} className={cn("border-t-4 pt-2 text-[0.875rem] font-semibold", i <= step ? "border-brand text-fg" : "border-hair text-fg-2")}>
              {i <= step && <Check className="mr-1 inline size-4 text-brand" />}{t(s.label)}
              <span className="block text-[0.8125rem] font-normal text-fg-2">
                {s.key === "reserved" ? formatTimestamp(b.createdAt) : s.key === "out" ? b.dispatchedAt && formatTimestamp(b.dispatchedAt) : b.returnedAt && formatTimestamp(b.returnedAt)}
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-5">
          {live && b.status === "reserved" && can("bookings.status") && (
            <ActionForm op="booking.dispatch" values={{ id }}><Submit className="min-h-14 sm:w-full"><Truck className="size-5" /> {t("Stock has left for the event")}</Submit></ActionForm>
          )}
          {live && b.status === "out" && can("bookings.status") && (
            <Card title={t("Take back")}>
              <ReturnForm op="booking.return" id={id} all date={date} lines={lines.map((l) => ({ itemId: l.itemId, name: l.name, unit: l.unit, max: l.qty }))} />
            </Card>
          )}
          <Card title={`${t("Items")} · ${t("{n} pieces", { n: b.pieces })}`} flush>
            <div className="divide-y divide-hair">
              {lines.map((l) => (
                <RowLink
                  key={l.itemId}
                  href={`/admin/inventory/${l.itemId}`}
                  lead={<ItemPhoto itemId={l.itemId} version={l.imageVersion} name={l.name} size={44} />}
                  title={l.name}
                  sub={l.category}
                  badges={
                    b.status === "returned" && (l.damagedQty > 0 || (l.returnedQty ?? l.qty) < l.qty) ? (
                      <>
                        {l.damagedQty > 0 && <Badge tone="gold">{t("{n} damaged", { n: l.damagedQty })}</Badge>}
                        {(l.returnedQty ?? l.qty) < l.qty && <Badge tone="red">{t("{n} missing", { n: l.qty - l.returnedQty! })}</Badge>}
                      </>
                    ) : undefined
                  }
                  right={<><b className="tabular-nums">{l.qty}</b> <span className="text-[0.875rem] text-fg-2">{l.unit}</span></>}
                />
              ))}
            </div>
          </Card>
          {admin && <HistoryCard entries={history} t={t} lang={lang} />}
        </div>

        <div className="min-w-0 space-y-3">
          <Card>
            <Facts
              items={[
                [t("Customer"), b.customerId && can("customers.view") ? <Link href={`/admin/customers/${b.customerId}`} className="underline">{b.clientName}</Link> : b.clientName],
                [t("Phone"), b.clientPhone && <a href={telLink(b.clientPhone)} className="inline-flex items-center gap-1.5 underline"><Phone className="size-4" /> {b.clientPhone}</a>],
                [t("Venue"), b.venue],
                [t("Notes"), b.notes],
                [t("Enquiry"), b.enquiryId && can("enquiries") ? <Link href={`/admin/enquiries#enquiry-${b.enquiryId}`} className="underline">{t("Open")}</Link> : null],
                [t("Added by"), b.createdBy],
              ]}
            />
          </Card>
          {bills.length > 0 && (
            <Card title={t("Bills")} flush>
              {bills.map((v) => <RowLink key={v.id} href={`/admin/bills/${v.id}`} title={billNumber(settings.prefix, v.number)} badges={<Status of={`bill.${v.state}`} t={t} />} right={<b className="tabular-nums">{rupees(v.total)}</b>} />)}
            </Card>
          )}
          {live && (
            <>
              {can("billing.create") && b.status !== "cancelled" && !bills.length && <Link href={`/admin/bills/new?booking=${id}`} className={adminButton({ variant: "secondary", className: "w-full" })}><ReceiptText className="size-5" /> {t("Make a bill")}</Link>}
              {can("bookings.change") && (
                <>
                  {b.status === "reserved" && (
                    <>
                      <Link href={`/admin/bookings/${id}/edit`} className={adminButton({ variant: "secondary", className: "w-full" })}><Pencil className="size-5" /> {t("Edit booking")}</Link>
                      <Reveal label={t("Cancel booking")} icon={Ban} variant="danger">
                        <ActionForm op="booking.cancel" values={{ id }}>
                          {!admin && <p className="font-medium text-gold-ink">{t("An admin has to approve this change first.")}</p>}
                          <Reason />
                          <Submit variant="danger">{admin ? t("Cancel booking") : t("Send for approval")}</Submit>
                        </ActionForm>
                      </Reveal>
                    </>
                  )}
                  {b.status !== "out" && <DeleteForm op="booking.delete" id={id} label="Delete" t={t} asks={!admin} note="Deleted records are kept and can be restored by an admin." />}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
