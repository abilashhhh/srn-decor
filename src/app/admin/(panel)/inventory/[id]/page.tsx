import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { bookingsForItem, getItemWithStock, listCategories, listMovements, type MovementKind } from "@/lib/admin/inventory";
import { formatRange, formatTimestamp } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { archiveItem } from "@/app/admin/actions";
import { AdjustForm, ItemForm } from "@/components/admin/forms";
import { adminButton, Badge, BookingStatus, Card, Notice, PageTitle, Stat } from "@/components/admin/ui";
import { ItemPhoto, itemImageUrl } from "@/components/admin/item-photo";

export const metadata: Metadata = { title: "Item" };

const movementLabel: Record<MovementKind, string> = {
  created: "Added to inventory",
  purchase: "Bought / added",
  damaged: "Sent for repair",
  repaired: "Back from repair",
  lost: "Lost / written off",
  correction: "Stock count",
  dispatch: "Sent to event",
  return: "Returned from event",
  "returned-damaged": "Came back damaged",
  missing: "Missing after event",
};

export default async function ItemPage({ params, searchParams }: PageProps<"/admin/inventory/[id]">) {
  const id = Number((await params).id);
  const sp = await searchParams;
  const item = Number.isInteger(id) ? await getItemWithStock(id) : null;
  if (!item) notFound();
  const [bookings, movements, categories] = await Promise.all([bookingsForItem(id), listMovements(id), listCategories()]);

  return (
    <>
      <PageTitle
        back={
          <Link href="/admin/inventory" className="mb-3 inline-flex items-center gap-1.5 text-sm text-fg-2 hover:text-fg">
            <ArrowLeft className="size-4" /> Inventory
          </Link>
        }
        title={item.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {item.category}
            {item.location && <> · {item.location}</>}
            {item.low && <Badge tone="gold">Low stock</Badge>}
            {item.archived && <Badge>Archived</Badge>}
          </span>
        }
      />

      {sp.created && <Notice tone="success">Item added. You can reserve it for events straight away.</Notice>}
      {typeof sp.error === "string" && <Notice tone="error">{sp.error}</Notice>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Available today" value={Math.max(0, item.available)} hint={item.unit} tone={item.available > 0 ? "good" : "bad"} />
        <Stat label="Out at events" value={item.out} hint={item.unit} tone={item.out ? "warn" : "default"} />
        <Stat label="In repair" value={item.repair} hint={item.unit} />
        <Stat label="Owned" value={item.total} hint={item.minQty ? `Keep at least ${item.minQty}` : item.unit} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Booked for events" flush>
            {bookings.length === 0 ? (
              <p className="px-5 py-6 text-sm text-fg-2">Not reserved for any upcoming event.</p>
            ) : (
              <ul className="divide-y divide-hair">
                {bookings.map((b) => (
                  <li key={b.id}>
                    <Link href={`/admin/bookings/${b.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-page">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-fg">{b.title}</span>
                        <span className="block text-[0.8125rem] text-fg-2">{formatRange(b.start, b.end)}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <span className="text-sm font-semibold tabular-nums">
                          {b.qty} <span className="text-[0.8125rem] font-normal text-fg-2">{item.unit}</span>
                        </span>
                        <BookingStatus status={b.status as "reserved" | "out"} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Details">
            <ItemForm
              item={{ id: item.id, name: item.name, category: item.category, unit: item.unit, minQty: item.minQty, location: item.location, notes: item.notes }}
              categories={categories.map((c) => c.name)}
              imageUrl={item.imageVersion ? itemImageUrl(item.id, item.imageVersion) : null}
            />
          </Card>

          <Card title="History" flush>
            <ul className="divide-y divide-hair">
              {movements.map((m) => (
                <li key={m.id} className="flex items-start justify-between gap-4 px-5 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="block text-fg">{movementLabel[m.kind] ?? m.kind}</span>
                    <span className="block text-[0.8125rem] text-fg-2">
                      {formatTimestamp(m.createdAt)}
                      {m.bookingId && (
                        <>
                          {" · "}
                          <Link href={`/admin/bookings/${m.bookingId}`} className="underline">
                            {m.bookingTitle}
                          </Link>
                        </>
                      )}
                      {m.note && ` · ${m.note}`}
                    </span>
                  </span>
                  <span className={cn("shrink-0 font-semibold tabular-nums", m.qty > 0 ? "text-ok" : m.qty < 0 ? "text-danger" : "text-fg-2")}>
                    {m.kind === "damaged" || m.kind === "repaired" || m.kind === "returned-damaged" || m.kind === "return"
                      ? m.qty
                      : m.qty > 0
                        ? `+${m.qty}`
                        : m.qty}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-10 lg:self-start">
          {item.imageVersion && (
            <a href={itemImageUrl(item.id, item.imageVersion)} target="_blank" rel="noopener noreferrer" className="block" aria-label="Open photo full size">
              <ItemPhoto itemId={item.id} version={item.imageVersion} name={item.name} size={352} className="aspect-square h-auto! w-full! border border-hair" />
            </a>
          )}
          <Card title="Update stock">
            <AdjustForm itemId={item.id} unit={item.unit} />
          </Card>
          <form action={archiveItem} className="rounded-2xl border border-hair p-5">
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="archive" value={item.archived ? "0" : "1"} />
            <p className="text-sm font-semibold text-fg">{item.archived ? "Restore item" : "Archive item"}</p>
            <p className="mt-1 mb-4 text-[0.8125rem] leading-relaxed text-fg-2">
              {item.archived
                ? "Bring it back into the inventory and bookings."
                : "Hides it from the inventory and booking forms. Its history is kept."}
            </p>
            <button type="submit" className={adminButton({ variant: item.archived ? "secondary" : "danger", size: "sm" })}>
              {item.archived ? "Restore" : "Archive"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
