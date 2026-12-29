import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listItemsWithStock } from "@/lib/admin/inventory";
import { getEnquiry } from "@/lib/admin/enquiries";
import { isIsoDate } from "@/lib/dates";
import { BookingForm } from "@/components/admin/forms";
import { adminButton, Card, EmptyState, Notice, PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New booking" };

export default async function NewBookingPage({ searchParams }: PageProps<"/admin/bookings/new">) {
  const sp = await searchParams;
  const enquiryId = Number(sp.enquiry);
  const [items, enquiry] = await Promise.all([
    listItemsWithStock(),
    Number.isInteger(enquiryId) && enquiryId > 0 ? getEnquiry(enquiryId) : null,
  ]);

  const date = enquiry && isIsoDate(enquiry.eventDate) ? enquiry.eventDate : isIsoDate(sp.date) ? sp.date : undefined;

  return (
    <div className="max-w-4xl">
      <PageTitle
        back={
          <Link href="/admin/bookings" className="mb-3 inline-flex items-center gap-1.5 text-sm text-fg-2 hover:text-fg">
            <ArrowLeft className="size-4" /> Bookings
          </Link>
        }
        title="New booking"
        description="Reserve stock for an event. You'll be warned if anything isn't free on those dates."
      />
      {enquiry && <Notice>Filled in from {enquiry.name}&rsquo;s enquiry — check the details and add the items.</Notice>}
      {items.length === 0 ? (
        <EmptyState title="Add stock first" actions={<Link href="/admin/inventory/import" className={adminButton()}>Import your list</Link>}>
          Bookings reserve items from your inventory, so add some items first.
        </EmptyState>
      ) : (
        <Card>
          <BookingForm
            items={items.map(({ id, name, category, unit }) => ({ id, name, category, unit }))}
            booking={
              enquiry
                ? {
                    title: `${enquiry.name} — ${enquiry.eventType}`,
                    clientName: enquiry.name,
                    clientPhone: enquiry.phone,
                    venue: enquiry.location,
                    start: date,
                    end: date,
                    notes: [enquiry.guests && `Guests: ${enquiry.guests}`, enquiry.budget && `Budget: ${enquiry.budget}`, enquiry.message]
                      .filter(Boolean)
                      .join("\n"),
                    enquiryId: enquiry.id,
                  }
                : date
                  ? { start: date, end: date }
                  : undefined
            }
          />
        </Card>
      )}
    </div>
  );
}
