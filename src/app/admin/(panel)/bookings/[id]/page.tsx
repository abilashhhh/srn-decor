import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Pencil, Phone, Truck } from "lucide-react";
import { getBooking } from "@/lib/admin/bookings";
import { formatDay, formatRange, formatTimestamp, today } from "@/lib/dates";
import { cn, telLink } from "@/lib/utils";
import { cancel, dispatch } from "@/app/admin/actions";
import { ReturnForm } from "@/components/admin/forms";
import { adminButton, Badge, BookingStatus, Card, Notice, PageTitle } from "@/components/admin/ui";
import { ItemPhoto } from "@/components/admin/item-photo";

export const metadata: Metadata = { title: "Booking" };

const steps = [
  { key: "reserved", label: "Reserved" },
  { key: "out", label: "Dispatched" },
  { key: "returned", label: "Returned" },
] as const;

export default async function BookingPage({ params, searchParams }: PageProps<"/admin/bookings/[id]">) {
  const id = Number((await params).id);
  const sp = await searchParams;
  const found = Number.isInteger(id) ? await getBooking(id) : null;
  if (!found) notFound();
  const { booking: b, lines } = found;
  const date = today();
  const stepIndex = steps.findIndex((s) => s.key === b.status);
  const overdue = b.status === "out" && b.end < date;

  return (
    <>
      <PageTitle
        back={
          <Link href="/admin/bookings" className="mb-3 inline-flex items-center gap-1.5 text-sm text-fg-2 hover:text-fg">
            <ArrowLeft className="size-4" /> Bookings
          </Link>
        }
        title={b.title}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {formatRange(b.start, b.end)}
            <BookingStatus status={b.status} />
            {overdue && <Badge tone="red">Overdue since {formatDay(b.end)}</Badge>}
          </span>
        }
        actions={
          b.status === "reserved" ? (
            <Link href={`/admin/bookings/${b.id}/edit`} className={adminButton({ variant: "secondary" })}>
              <Pencil className="size-4" /> Edit
            </Link>
          ) : undefined
        }
      />

      {sp.created && <Notice tone="success">Stock reserved. It won&rsquo;t be offered to other events on these dates.</Notice>}
      {typeof sp.error === "string" && <Notice tone="error">{sp.error}</Notice>}

      {b.status !== "cancelled" && (
        <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Progress">
          {steps.map((s, i) => {
            const done = i <= stepIndex;
            return (
              <li key={s.key} className={cn("border-t-2 pt-2.5 text-[0.8125rem] font-semibold tracking-wide uppercase", done ? "border-gold text-fg" : "border-hair text-fg-2")}>
                <span className="flex items-center gap-1.5">
                  {done && <Check className="size-3.5 text-gold-ink" />}
                  {s.label}
                </span>
                <span className="mt-0.5 block font-normal tracking-normal normal-case text-fg-2">
                  {s.key === "reserved" && formatTimestamp(b.createdAt)}
                  {s.key === "out" && b.dispatchedAt && formatTimestamp(b.dispatchedAt)}
                  {s.key === "returned" && b.returnedAt && formatTimestamp(b.returnedAt)}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          {b.status === "out" ? (
            <Card title="Check stock back in">
              <ReturnForm bookingId={b.id} lines={lines.map((l) => ({ itemId: l.itemId, name: l.name, unit: l.unit, qty: l.qty }))} />
            </Card>
          ) : (
            <Card title={`Items · ${b.pieces} pieces`} flush>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-hair text-left text-[0.8125rem] tracking-wide text-fg-2 uppercase">
                    <th className="px-5 py-2.5 font-semibold">Item</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Qty</th>
                    {b.status === "returned" && <th className="px-5 py-2.5 text-right font-semibold">Back</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-hair">
                  {lines.map((l) => (
                    <tr key={l.itemId}>
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-3">
                          <ItemPhoto itemId={l.itemId} version={l.imageVersion} name={l.name} size={40} />
                          <span>
                            <Link href={`/admin/inventory/${l.itemId}`} className="font-medium text-fg hover:underline">
                              {l.name}
                            </Link>
                            <span className="block text-[0.8125rem] text-fg-2">{l.category}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums">
                        {l.qty} <span className="text-[0.8125rem] text-fg-2">{l.unit}</span>
                      </td>
                      {b.status === "returned" && (
                        <td className="px-5 py-3 text-right text-[0.8125rem]">
                          <span className="tabular-nums">{l.returnedQty ?? l.qty}</span>
                          {l.damagedQty > 0 && <Badge tone="gold">{l.damagedQty} damaged</Badge>}
                          {l.returnedQty !== null && l.returnedQty < l.qty && <Badge tone="red">{l.qty - l.returnedQty} missing</Badge>}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}

          {b.notes && (
            <Card title="Notes">
              <p className="text-sm leading-relaxed whitespace-pre-line text-fg">{b.notes}</p>
            </Card>
          )}
        </div>

        <div className="space-y-6 lg:sticky lg:top-10 lg:self-start">
          <Card title="Event">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-[0.8125rem] text-fg-2">Dates</dt>
                <dd className="text-fg">{formatRange(b.start, b.end)}</dd>
              </div>
              <div>
                <dt className="text-[0.8125rem] text-fg-2">Venue</dt>
                <dd className="text-fg">{b.venue || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.8125rem] text-fg-2">Client</dt>
                <dd className="text-fg">{b.clientName || "—"}</dd>
              </div>
              {b.clientPhone && (
                <div>
                  <dt className="text-[0.8125rem] text-fg-2">Phone</dt>
                  <dd>
                    <a href={telLink(b.clientPhone)} className="inline-flex items-center gap-1.5 text-fg underline">
                      <Phone className="size-3.5" /> {b.clientPhone}
                    </a>
                  </dd>
                </div>
              )}
              {b.enquiryId && (
                <div>
                  <dt className="text-[0.8125rem] text-fg-2">From enquiry</dt>
                  <dd>
                    <Link href={`/admin/enquiries#enquiry-${b.enquiryId}`} className="text-fg underline">
                      View enquiry
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          </Card>

          {b.status === "reserved" && (
            <div className="space-y-3 rounded-2xl border border-hair p-5">
              <form action={dispatch}>
                <input type="hidden" name="id" value={b.id} />
                <button type="submit" className={adminButton({ className: "w-full" })}>
                  <Truck className="size-4" /> Mark as dispatched
                </button>
              </form>
              <p className="text-[0.8125rem] leading-relaxed text-fg-2">Do this when the stock leaves for the venue.</p>
              <form action={cancel} className="border-t border-hair pt-3">
                <input type="hidden" name="id" value={b.id} />
                <button type="submit" className={adminButton({ variant: "danger", size: "sm" })}>
                  Cancel booking
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
