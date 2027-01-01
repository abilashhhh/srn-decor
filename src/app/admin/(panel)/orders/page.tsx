import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { param } from "@/components/admin/parts";
import { SearchList } from "@/components/admin/search";
import { adminButton, Badge, Chips, EmptyState, PageTitle, RowLink, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import type { K } from "@/lib/admin/i18n";
import { holdings, listOrders, type Holding, type OrderView } from "@/lib/admin/orders";
import { formatDay, today } from "@/lib/dates";

export const metadata: Metadata = { title: "Orders" };

const views: { value: OrderView | "held"; label: K }[] = [
  { value: "active", label: "Current and upcoming" }, { value: "held", label: "Who has what" }, { value: "overdue", label: "Overdue" }, { value: "pending", label: "Pending" },
  { value: "past", label: "Finished" }, { value: "cancelled", label: "Cancelled" },
];

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const { t, can } = await requirePage("bookings.view", "scaff");
  const asked = param((await searchParams).show);
  const view = views.find((v) => v.value === asked)?.value ?? "active";
  const date = today();
  const [orders, held] = await Promise.all([view === "held" ? [] : listOrders(view), view === "held" ? holdings() : []]);
  const late = (due: string) => <Badge tone="red">{t("Overdue since {date}", { date: formatDay(due) })}</Badge>;
  const byOrder = new Map<number, Holding[]>();
  for (const h of held) byOrder.set(h.orderId, [...(byOrder.get(h.orderId) ?? []), h]);

  const rows =
    view === "held"
      ? [...byOrder.values()].map((items) => {
          const [h] = items;
          return {
            key: h.orderId,
            search: [h.customer, h.phone, h.site, ...items.map((i) => i.item)],
            node: (
              <RowLink
                href={`/admin/orders/${h.orderId}`}
                title={h.customer}
                sub={<>{h.site && <span className="block">{h.site}</span>}{items.map((i) => <span key={i.itemId} className="block text-fg">{i.item} × <b>{i.held}</b></span>)}</>}
                badges={h.due < date ? late(h.due) : <Badge>{t("Due {date}", { date: formatDay(h.due) })}</Badge>}
                right={<><b className="block tabular-nums">{items.reduce((n, i) => n + i.held, 0)}</b><span className="text-[0.8125rem] text-fg-2">{t("pieces")}</span></>}
              />
            ),
          };
        })
      : orders.map((o) => ({
          key: o.id,
          search: [o.customer, o.customerMl, o.aliases, o.phone, o.site, o.items, `#${o.id}`],
          node: (
            <RowLink
              href={`/admin/orders/${o.id}`}
              title={<>{o.customer} <span className="font-normal text-fg-2">#{o.id}</span></>}
              sub={[o.site, t("Due {date}", { date: formatDay(o.due) })].filter(Boolean).join(" · ")}
              badges={<><Status of={`order.${o.status}`} t={t} />{o.status === "out" && o.due < date && late(o.due)}{o.status === "out" && o.sent < o.ordered && <Badge tone="blue">{t("{n} still to send", { n: o.ordered - o.sent })}</Badge>}</>}
              right={<><b className="block tabular-nums">{o.status === "out" ? o.held : o.ordered}</b><span className="text-[0.8125rem] text-fg-2">{o.status === "out" ? t("out now") : t("pieces")}</span></>}
            />
          ),
        }));
  const chips = <Chips label={t("Orders")} items={views.map((v) => ({ href: v.value === "active" ? "/admin/orders" : `/admin/orders?show=${v.value}`, label: t(v.label), active: v.value === view }))} />;

  return (
    <>
      <PageTitle title={t("Orders")} actions={can("bookings.create") && <Link href="/admin/orders/new" className={adminButton()}><Plus className="size-5" /> {t("New order")}</Link>} />
      {rows.length ? <SearchList key={view} placeholder={t("Search customer, site or item")} rows={rows}>{chips}</SearchList> : <>{chips}<EmptyState title={t("No orders here")} /></>}
    </>
  );
}
