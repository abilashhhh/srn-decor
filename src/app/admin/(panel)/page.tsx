import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { inventoryTotals } from "@/lib/admin/inventory";
import { bookingOverview } from "@/lib/admin/bookings";
import { countEnquiries, listEnquiries } from "@/lib/admin/enquiries";
import { hasSampleData } from "@/lib/admin/sample-data";
import { addSampleData, clearSampleData } from "@/app/admin/actions";
import { formatDay, formatRange, formatTimestamp, today } from "@/lib/dates";
import { adminButton, Badge, BookingStatus, Card, EmptyState, Notice, PageTitle, Stat } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Dashboard" };

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const date = today();
  const [stock, bookings, counts, enquiries, sample] = await Promise.all([
    inventoryTotals(),
    bookingOverview(14),
    countEnquiries(),
    listEnquiries("new"),
    hasSampleData(),
  ]);

  return (
    <>
      <PageTitle
        title={greeting()}
        description={`${formatDay(date)} — here's where your stock stands today.`}
        actions={
          <>
            <Link href="/admin/bookings/new" className={adminButton()}>
              <Plus className="size-4" /> New booking
            </Link>
            <Link href="/admin/availability" className={adminButton({ variant: "secondary" })}>
              Check availability
            </Link>
          </>
        }
      />

      {sp.sample === "removed" && <Notice tone="success">Sample data removed. Everything left is your own.</Notice>}
      {typeof sp.error === "string" && <Notice tone="error">{sp.error}</Notice>}

      {sample && (
        <div className="mb-8 flex flex-col gap-3 rounded-lg border border-gold/40 bg-warn-soft px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-fg">
            <strong className="text-fg">You&rsquo;re looking at sample data</strong> — example stock, bookings and enquiries to try things out.
            Remove it before adding your own.
          </p>
          <form action={clearSampleData}>
            <button type="submit" className={adminButton({ variant: "secondary", size: "sm" })}>
              Remove sample data
            </button>
          </form>
        </div>
      )}

      {stock.items === 0 && (
        <div className="mb-8">
          <EmptyState
            title="Let's add your stock"
            actions={
              <>
                <Link href="/admin/inventory/import" className={adminButton()}>
                  Import your list
                </Link>
                <Link href="/admin/inventory/new" className={adminButton({ variant: "secondary" })}>
                  Add one item
                </Link>
                <form action={addSampleData}>
                  <button type="submit" className={adminButton({ variant: "ghost" })}>
                    Try it with sample data
                  </button>
                </form>
              </>
            }
          >
            Paste your item list from Excel or Google Sheets, or upload a CSV — quantities, categories and locations come across in one go.
            Or load sample data to see how everything works first.
          </EmptyState>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Available today" value={stock.available.toLocaleString("en-IN")} hint={`of ${stock.units.toLocaleString("en-IN")} pieces · ${stock.items} items`} tone="good" />
        <Stat label="Out at events" value={stock.out.toLocaleString("en-IN")} hint={`${bookings.out.length} booking${bookings.out.length === 1 ? "" : "s"} out`} tone={stock.out ? "warn" : "default"} />
        <Stat label="In repair" value={stock.repair.toLocaleString("en-IN")} hint="Not bookable until repaired" />
        <Stat label="New enquiries" value={counts.new} hint={`${counts.all} in total`} tone={counts.new ? "warn" : "default"} />
      </div>

      {stock.overbooked.length > 0 && (
        <div role="alert" className="mt-6 rounded-md border border-[#a3322f]/25 bg-danger-soft px-4 py-3 text-sm text-danger">
          <strong>Short of stock today:</strong>{" "}
          {stock.overbooked.map((i, n) => (
            <span key={i.id}>
              {n > 0 && ", "}
              <Link href={`/admin/inventory/${i.id}`} className="underline">
                {i.name}
              </Link>{" "}
              ({Math.abs(i.available)} {i.unit} short)
            </span>
          ))}
          . Items may have gone for repair after being booked.
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Out right now"
          actions={<Link href="/admin/bookings" className="text-[0.8125rem] font-semibold text-gold-ink hover:underline">All bookings</Link>}
          flush
        >
          {bookings.out.length === 0 ? (
            <p className="px-5 py-6 text-sm text-fg-2">Everything is in the godown.</p>
          ) : (
            <ul className="divide-y divide-hair">
              {bookings.out.map((b) => (
                <li key={b.id}>
                  <Link href={`/admin/bookings/${b.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-page">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-fg">{b.title}</span>
                      <span className="block text-[0.8125rem] text-fg-2">
                        {b.venue || "—"} · {b.pieces} pcs
                      </span>
                    </span>
                    {b.end < date ? (
                      <Badge tone="red">Overdue since {formatDay(b.end)}</Badge>
                    ) : (
                      <span className="shrink-0 text-[0.8125rem] text-fg-2">Back {formatDay(b.end)}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Next 14 days"
          actions={<Link href="/admin/bookings/new" className="text-[0.8125rem] font-semibold text-gold-ink hover:underline">New booking</Link>}
          flush
        >
          {bookings.upcoming.length === 0 ? (
            <p className="px-5 py-6 text-sm text-fg-2">No reservations in the next two weeks.</p>
          ) : (
            <ul className="divide-y divide-hair">
              {bookings.upcoming.map((b) => (
                <li key={b.id}>
                  <Link href={`/admin/bookings/${b.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-page">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-fg">{b.title}</span>
                      <span className="block text-[0.8125rem] text-fg-2">
                        {formatRange(b.start, b.end)} · {b.pieces} pcs
                      </span>
                    </span>
                    <BookingStatus status={b.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Low stock"
          actions={<Link href="/admin/inventory?status=low" className="text-[0.8125rem] font-semibold text-gold-ink hover:underline">View</Link>}
          flush
        >
          {stock.low.length === 0 ? (
            <p className="px-5 py-6 text-sm text-fg-2">Nothing is below its minimum.</p>
          ) : (
            <ul className="divide-y divide-hair">
              {stock.low.slice(0, 8).map((i) => (
                <li key={i.id}>
                  <Link href={`/admin/inventory/${i.id}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-page">
                    <span className="min-w-0 truncate font-medium text-fg">{i.name}</span>
                    <span className="shrink-0 text-[0.8125rem] text-fg-2 tabular-nums">
                      {i.total - i.repair} usable · keep {i.minQty}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="New enquiries"
          actions={<Link href="/admin/enquiries" className="text-[0.8125rem] font-semibold text-gold-ink hover:underline">Inbox</Link>}
          flush
        >
          {enquiries.length === 0 ? (
            <p className="px-5 py-6 text-sm text-fg-2">No new enquiries. Website enquiries appear here.</p>
          ) : (
            <ul className="divide-y divide-hair">
              {enquiries.slice(0, 6).map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/enquiries#enquiry-${e.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-page">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-fg">
                        {e.name} · {e.eventType}
                      </span>
                      <span className="block text-[0.8125rem] text-fg-2">{formatTimestamp(e.createdAt)}</span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-fg-2" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
