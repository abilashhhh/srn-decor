import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { listBookings, type BookingView } from "@/lib/admin/bookings";
import { formatRange, today } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { adminButton, Badge, BookingStatus, EmptyState, input, PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Bookings" };

const views: { value: BookingView; label: string }[] = [
  { value: "active", label: "Upcoming & out" },
  { value: "past", label: "Returned" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  const sp = await searchParams;
  const view = (views.find((v) => v.value === sp.view)?.value ?? "active") as BookingView;
  const q = typeof sp.q === "string" ? sp.q : "";
  const bookings = await listBookings({ view, q });
  const date = today();

  return (
    <>
      <PageTitle
        title="Bookings"
        description="Stock reserved for events. Reserve → dispatch on the day → mark returned when it's back."
        actions={
          <Link href="/admin/bookings/new" className={adminButton()}>
            <Plus className="size-4" /> New booking
          </Link>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Booking status" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {views.map((v) => (
            <Link
              key={v.value}
              href={`/admin/bookings?view=${v.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              aria-current={view === v.value ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                view === v.value ? "border-ink bg-ink text-ivory" : "border-line-strong/70 text-ink/75 hover:border-ink/50",
              )}
            >
              {v.label}
            </Link>
          ))}
        </nav>
        <form role="search" className="relative sm:w-72">
          <input type="hidden" name="view" value={view} />
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search event, client, venue" aria-label="Search bookings" className={cn(input, "pl-9")} />
        </form>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          title={view === "active" ? "No upcoming bookings" : "Nothing here yet"}
          actions={<Link href="/admin/bookings/new" className={adminButton()}>New booking</Link>}
        >
          Reserve stock for an event so it can&rsquo;t be double-booked.
        </EmptyState>
      ) : (
        <ul className="overflow-hidden rounded-lg border border-line bg-paper">
          {bookings.map((b) => (
            <li key={b.id} className="border-b border-line last:border-0">
              <Link href={`/admin/bookings/${b.id}`} className="grid gap-2 px-5 py-4 hover:bg-ivory sm:grid-cols-[1fr_12rem_8rem_9rem] sm:items-center">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{b.title}</span>
                  <span className="block truncate text-xs text-muted">
                    {[b.clientName, b.venue].filter(Boolean).join(" · ") || "—"}
                  </span>
                </span>
                <span className="text-sm text-ink/85">{formatRange(b.start, b.end)}</span>
                <span className="text-sm text-muted tabular-nums">
                  {b.lines} items · {b.pieces} pcs
                </span>
                <span className="flex flex-wrap gap-1.5 sm:justify-end">
                  <BookingStatus status={b.status} />
                  {b.status === "out" && b.end < date && <Badge tone="red">Overdue</Badge>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
