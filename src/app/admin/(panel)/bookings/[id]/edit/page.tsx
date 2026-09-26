import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getBooking } from "@/lib/admin/bookings";
import { listItemsWithStock } from "@/lib/admin/inventory";
import { BookingForm } from "@/components/admin/forms";
import { Card, PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Edit booking" };

export default async function EditBookingPage({ params }: PageProps<"/admin/bookings/[id]/edit">) {
  const id = Number((await params).id);
  const found = Number.isInteger(id) ? await getBooking(id) : null;
  if (!found) notFound();
  if (found.booking.status !== "reserved") redirect(`/admin/bookings/${id}`);
  const { booking, lines } = found;
  const items = await listItemsWithStock();

  return (
    <div className="max-w-4xl">
      <PageTitle
        back={
          <Link href={`/admin/bookings/${id}`} className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> {booking.title}
          </Link>
        }
        title="Edit booking"
      />
      <Card>
        <BookingForm
          items={items.map(({ id: itemId, name, category, unit }) => ({ id: itemId, name, category, unit }))}
          booking={{ ...booking, lines: lines.map((l) => ({ itemId: l.itemId, qty: l.qty })) }}
        />
      </Card>
    </div>
  );
}
