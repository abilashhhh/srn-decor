import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BookingForm } from "@/components/admin/lines";
import { idParam } from "@/components/admin/parts";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { getBooking } from "@/lib/admin/bookings";
import { customerChoices } from "@/lib/admin/customers";
import { itemChoices, listItemsWithStock } from "@/lib/admin/inventory";

export const metadata: Metadata = { title: "Edit booking" };

export default async function EditBookingPage({ params }: PageProps<"/admin/bookings/[id]/edit">) {
  const { t, can } = await requirePage("bookings.change", "decor");
  const id = await idParam(params);
  const found = id ? await getBooking(id) : null;
  if (!found) notFound();
  const { booking: b, lines } = found;
  if (b.status !== "reserved" || b.deletedAt) redirect(`/admin/bookings/${id}`);
  const [items, customers] = await Promise.all([listItemsWithStock("decor", { start: b.start, end: b.end, excludeBooking: id }), customerChoices("decor")]);
  return (
    <div className="max-w-3xl">
      <PageTitle back={{ href: `/admin/bookings/${id}`, label: b.title }} title={t("Edit booking")} />
      <Card>
        <BookingForm
          items={itemChoices(items)}
          customers={customers}
          asks={!can("admin")}
          booking={{
            id, title: b.title, customer: { id: b.customerId, name: b.clientName, phone: b.clientPhone }, venue: b.venue, start: b.start, end: b.end, notes: b.notes, enquiryId: b.enquiryId,
            lines: lines.map((l) => ({ itemId: l.itemId, qty: l.qty })),
          }}
        />
      </Card>
    </div>
  );
}
