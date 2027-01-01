import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, Boxes, Pencil } from "lucide-react";
import { ActionForm, Reason, Submit } from "@/components/admin/forms";
import { ItemForm } from "@/components/admin/item-form";
import { ItemPhoto, itemImageUrl } from "@/components/admin/item-photo";
import { AdjustForm } from "@/components/admin/lines";
import { DeletedNotice, DeleteForm, HistoryCard, idParam, PendingNotice } from "@/components/admin/parts";
import { Badge, Card, Facts, Nothing, PageTitle, Reveal, RowLink, Stat, Stats, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import type { K } from "@/lib/admin/i18n";
import { bookingsForItem, categoriesOf, getItemWithStock, listItemsWithStock, listMovements, placesOf, type MovementKind } from "@/lib/admin/inventory";
import { rupees } from "@/lib/admin/money";
import { holdings } from "@/lib/admin/orders";
import { historyOf, pendingFor } from "@/lib/admin/oversight";
import { formatDay, formatRange, formatTimestamp, today } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Item" };

const moves: Record<MovementKind, K> = {
  created: "Added to inventory", purchase: "Bought or added", damaged: "Damaged", "to-repair": "Sent for repair", repaired: "Repaired, back in use", scrapped: "Thrown away", lost: "Lost", found: "Found again",
  correction: "Counted again", moved: "Moved", dispatch: "Sent out", return: "Came back", missing: "Missing", "returned-damaged": "Came back damaged",
};
// These change what you own; the others only move it about.
const owned: MovementKind[] = ["created", "purchase", "scrapped", "lost", "found", "correction", "missing"];

export default async function ItemPage({ params }: PageProps<"/admin/inventory/[id]">) {
  const { biz, t, lang, can } = await requirePage("inventory.view");
  const id = await idParam(params);
  const item = id ? await getItemWithStock(biz, id) : null;
  const admin = can("admin");
  if (!item || (item.deletedAt && !admin)) notFound();
  const change = can("inventory.change") && !item.deletedAt;
  const [bookings, held, movements, all, pending, history] = await Promise.all([
    biz === "decor" ? bookingsForItem(id) : [],
    biz === "scaff" ? holdings({ itemId: id }) : [],
    listMovements(id),
    change ? listItemsWithStock(biz) : [],
    pendingFor("item", id),
    admin ? historyOf("item", id) : [],
  ]);
  const now = today();

  return (
    <>
      <PageTitle
        back={{ href: "/admin/inventory", label: t("Inventory") }}
        title={item.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {[item.nameMl, item.category, item.location].filter(Boolean).join(" · ")}
            {item.low && <Badge tone="red">{t("Low stock")}</Badge>}
            {item.archived && <Badge>{t("Archived")}</Badge>}
          </span>
        }
      />
      <DeletedNotice type="item" id={id} at={item.deletedAt} t={t} admin={admin} />
      <PendingNotice requests={pending} t={t} admin={admin} />

      <div className="grid gap-5 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-5">
          <Stats>
            <Stat label={t("Available")} value={Math.max(0, item.available)} hint={item.unit} tone={item.available > 0 ? "good" : "bad"} />
            <Stat label={biz === "scaff" ? t("With customers") : t("Out at events")} value={item.out} tone={item.out ? "warn" : "default"} />
            {biz === "scaff" && <Stat label={t("Damaged")} value={item.damaged} tone={item.damaged ? "bad" : "default"} />}
            <Stat label={t("In repair")} value={item.repair} />
            <Stat label={t("Owned")} value={item.total} hint={item.minQty ? t("Keep at least {n}", { n: item.minQty }) : item.unit} />
            {biz === "scaff" && item.promised > 0 && <Stat label={t("Waiting to be sent")} value={item.promised} />}
            {item.lost > 0 && <Stat label={t("Lost")} value={item.lost} tone="bad" />}
          </Stats>

          {change && !item.archived && (
            <Reveal label={t("Update stock")} icon={Boxes} variant="primary"><AdjustForm itemId={id} unit={item.unit} asks={!admin} /></Reveal>
          )}

          {biz === "decor" ? (
            <Card title={t("Booked for events")} flush>
              {bookings.length ? (
                <div className="divide-y divide-hair">
                  {bookings.map((b) => <RowLink key={b.id} href={`/admin/bookings/${b.id}`} title={b.title} sub={formatRange(b.start, b.end)} badges={<Status of={b.status} t={t} />} right={<b className="tabular-nums">{b.qty}</b>} />)}
                </div>
              ) : <Nothing>{t("Not booked for any event.")}</Nothing>}
            </Card>
          ) : (
            <Card title={t("Who has it")} flush>
              {held.length ? (
                <div className="divide-y divide-hair">
                  {held.map((h) => (
                    <RowLink
                      key={h.orderId}
                      href={`/admin/orders/${h.orderId}`}
                      title={h.customer}
                      sub={[h.site, t("since {date}", { date: formatDay(h.since) })].filter(Boolean).join(" · ")}
                      badges={h.due < now ? <Badge tone="red">{t("Overdue since {date}", { date: formatDay(h.due) })}</Badge> : <Badge>{t("Due {date}", { date: formatDay(h.due) })}</Badge>}
                      right={<b className="tabular-nums">{h.held}</b>}
                    />
                  ))}
                </div>
              ) : <Nothing>{t("Nobody has this now.")}</Nothing>}
            </Card>
          )}

          <Card title={t("Stock movements")} flush>
            <ul className="divide-y divide-hair">
              {movements.map((m) => (
                <li key={m.id} className="flex items-start justify-between gap-4 px-4 py-3">
                  <span className="min-w-0">
                    <span className="block font-medium">{t(moves[m.kind] ?? "Changed")}</span>
                    <span className="block text-[0.875rem] break-words text-fg-2">
                      {formatTimestamp(m.createdAt)}
                      {m.place && <> · <Link href={m.orderId ? `/admin/orders/${m.orderId}` : `/admin/bookings/${m.bookingId}`} className="underline">{m.place}</Link></>}
                      {m.by && ` · ${m.by}`}{m.note && ` · ${m.note}`}
                    </span>
                  </span>
                  <span className={cn("shrink-0 font-bold tabular-nums", owned.includes(m.kind) && (m.qty > 0 ? "text-ok" : m.qty < 0 && "text-danger"))}>{owned.includes(m.kind) && m.qty > 0 ? `+${m.qty}` : m.qty}</span>
                </li>
              ))}
            </ul>
            {!movements.length && <Nothing>{t("Nothing yet.")}</Nothing>}
          </Card>
          {admin && <HistoryCard entries={history} t={t} lang={lang} />}
        </div>

        <div className="min-w-0 space-y-3">
          {item.imageVersion && (
            <a href={itemImageUrl(id, item.imageVersion)} target="_blank" rel="noopener noreferrer" aria-label={t("Photo")} className="block max-w-sm">
              <ItemPhoto itemId={id} version={item.imageVersion} name={item.name} size={336} className="aspect-square h-auto! w-full! rounded-2xl border border-hair" />
            </a>
          )}
          {(item.aliases || item.notes || item.rate > 0) && (
            <Card><Facts items={[[t("Other names"), item.aliases], [t("Rent per day"), item.rate ? rupees(item.rate) : ""], [t("Notes"), item.notes]]} /></Card>
          )}
          {change && (
            <>
              <Reveal label={t("Edit details")} icon={Pencil}><ItemForm item={item} categories={categoriesOf(all)} places={placesOf(all)} biz={biz} asks={!admin} t={t} /></Reveal>
              <Reveal label={item.archived ? t("Bring back") : t("Archive")} icon={Archive}>
                <ActionForm op="item.archive" values={{ id, archive: item.archived ? "0" : "1" }}>
                  <p className="text-[0.9375rem] text-fg-2">{item.archived ? t("Shows it in the lists again.") : t("Hides it from the lists. Its history is kept.")}</p>
                  <Reason optional={admin} />
                  <Submit>{!admin ? t("Send for approval") : item.archived ? t("Bring back") : t("Archive")}</Submit>
                </ActionForm>
              </Reveal>
              <DeleteForm op="item.delete" id={id} label="Delete" t={t} asks={!admin} note="Deleted records are kept and can be restored by an admin." />
            </>
          )}
        </div>
      </div>
    </>
  );
}
