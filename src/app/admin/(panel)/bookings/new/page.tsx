import type { Metadata } from "next";
import Link from "next/link";
import { BookingForm } from "@/components/admin/lines";
import { adminButton, Card, EmptyState, Notice, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { customerChoices, getCustomer } from "@/lib/admin/customers";
import { getEnquiry } from "@/lib/admin/enquiries";
import { itemChoices, listItemsWithStock } from "@/lib/admin/inventory";
import { isIsoDate } from "@/lib/dates";

export const metadata: Metadata = { title: "New booking" };

export default async function NewBookingPage({ searchParams }: PageProps<"/admin/bookings/new">) {
  const { t, can } = await requirePage("bookings.create", "decor");
  const sp = await searchParams;
  const [enquiryId, customerId] = [Number(sp.enquiry) || 0, Number(sp.customer) || 0];
  const [items, customers, enquiry, customer] = await Promise.all([
    listItemsWithStock("decor"),
    customerChoices("decor"),
    enquiryId && can("enquiries") ? getEnquiry("decor", enquiryId) : null,
    customerId ? getCustomer("decor", customerId) : null,
  ]);
  const date = enquiry && isIsoDate(enquiry.eventDate) ? enquiry.eventDate : isIsoDate(sp.date) ? sp.date : undefined;

  return (
    <div className="max-w-3xl">
      <PageTitle back={{ href: "/admin/bookings", label: t("Bookings") }} title={t("New booking")} />
      {enquiry && <Notice>{t("Filled in from the enquiry by {name}. Check it and add the items.", { name: enquiry.name })}</Notice>}
      {!items.length ? (
        <EmptyState title={t("Add your stock first")} actions={can("inventory.change") && <Link href="/admin/inventory/new" className={adminButton()}>{t("Add item")}</Link>} />
      ) : (
        <Card>
          <BookingForm
            items={itemChoices(items)}
            customers={customers}
            booking={{
              start: date, end: date,
              ...(customer && { customer: { id: customer.id, name: customer.name, phone: customer.phone } }),
              ...(enquiry && {
                title: `${enquiry.name}, ${enquiry.eventType}`, customer: { id: null, name: enquiry.name, phone: enquiry.phone }, venue: enquiry.location, enquiryId: enquiry.id,
                notes: [enquiry.guests && `${t("Guests")}: ${enquiry.guests}`, enquiry.budget && `${t("Budget")}: ${enquiry.budget}`, enquiry.message].filter(Boolean).join("\n"),
              }),
            }}
          />
        </Card>
      )}
    </div>
  );
}
