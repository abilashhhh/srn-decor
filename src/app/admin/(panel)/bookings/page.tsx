import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, List, Plus, Search } from "lucide-react";
import { listBookings, listBookingsBetween, type BookingView } from "@/lib/admin/bookings";
import { listOpenEnquiriesBetween } from "@/lib/admin/enquiries";
import { formatRange, isIsoDate, today } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { BookingCalendar, monthDays } from "@/components/admin/calendar";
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
  const date = today();
  const calendar = sp.show === "calendar";

  return (
    <>
      <PageTitle
        title="Bookings"
        description="Stock reserved for events. Reserve → dispatch on the day → mark returned when it's back."
        actions={
          <>
            <Link href={calendar ? "/admin/bookings" : "/admin/bookings?show=calendar"} className={adminButton({ variant: "secondary" })}>
              {calendar ? <List className="size-4" /> : <CalendarDays className="size-4" />}
              {calendar ? "List" : "Calendar"}
            </Link>
            <Link href="/admin/bookings/new" className={adminButton()}>
              <Plus className="size-4" /> New booking
            </Link>
          </>
        }
      />
      {calendar ? <CalendarView month={typeof sp.month === "string" ? sp.month : ""} /> : <ListView view={view} q={q} date={date} />}
    </>
  );
}

async function CalendarView({ month: asked }: { month: string }) {
  const month = isIsoDate(`${asked}-01`) ? asked : today().slice(0, 7);
  const { days } = monthDays(month);
  const span = [days[0], days[days.length - 1]] as const;
  const [bookings, enquiries] = await Promise.all([listBookingsBetween(...span), listOpenEnquiriesBetween(...span)]);
  return <BookingCalendar month={month} bookings={bookings} enquiries={enquiries} />;
}

async function ListView({ view, q, date }: { view: BookingView; q: string; date: string }) {
  const bookings = await listBookings({ view, q });
  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Booking status" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {views.map((v) => (
            <Link
              key={v.value}
              href={`/admin/bookings?view=${v.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              aria-current={view === v.value ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                view === v.value ? "border-brand bg-brand text-on-brand" : "border-edge text-fg-2 hover:border-brand",
              )}
            >
              {v.label}
            </Link>
          ))}
        </nav>
        <form role="search" className="relative sm:w-72">
          <input type="hidden" name="view" value={view} />
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-2" />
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
        <ul className="overflow-hidden rounded-2xl border border-hair bg-surface">
          {bookings.map((b) => (
            <li key={b.id} className="border-b border-hair last:border-0">
              <Link href={`/admin/bookings/${b.id}`} className="grid gap-2 px-5 py-4 hover:bg-page sm:grid-cols-[1fr_12rem_8rem_9rem] sm:items-center">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-fg">{b.title}</span>
                  <span className="block truncate text-[0.8125rem] text-fg-2">
                    {[b.clientName, b.venue].filter(Boolean).join(" · ") || "—"}
                  </span>
                </span>
                <span className="text-sm text-fg">{formatRange(b.start, b.end)}</span>
                <span className="text-sm text-fg-2 tabular-nums">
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
