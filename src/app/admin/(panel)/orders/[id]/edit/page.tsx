import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { OrderForm } from "@/components/admin/lines";
import { idParam } from "@/components/admin/parts";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { customerChoices } from "@/lib/admin/customers";
import { itemChoices, listItemsWithStock } from "@/lib/admin/inventory";
import { toInput } from "@/lib/admin/money";
import { getOrder } from "@/lib/admin/orders";

export const metadata: Metadata = { title: "Edit order" };

export default async function EditOrderPage({ params }: PageProps<"/admin/orders/[id]/edit">) {
  const { t, can } = await requirePage("bookings.change", "scaff");
  const id = await idParam(params);
  const found = id ? await getOrder(id) : null;
  if (!found) notFound();
  const { order: o, lines } = found;
  if (o.deletedAt || (o.status !== "pending" && o.status !== "out")) redirect(`/admin/orders/${id}`);
  const [items, customers] = await Promise.all([listItemsWithStock("scaff"), customerChoices("scaff")]);
  return (
    <div className="max-w-3xl">
      <PageTitle back={{ href: `/admin/orders/${id}`, label: `${o.customer} #${id}` }} title={t("Edit order")} />
      <Card>
        <OrderForm
          items={itemChoices(items)}
          customers={customers}
          asks={!can("admin")}
          order={{
            id, customer: { id: o.customerId, name: o.customer, phone: o.phone }, site: o.site, start: o.start, due: o.due, notes: o.notes,
            lines: lines.map((l) => ({ itemId: l.itemId, qty: l.qty, rate: toInput(l.rate) })),
          }}
        />
      </Card>
    </div>
  );
}
