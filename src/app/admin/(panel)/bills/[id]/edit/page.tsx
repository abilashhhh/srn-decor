import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BillForm } from "@/components/admin/lines";
import { idParam } from "@/components/admin/parts";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { getInvoice } from "@/lib/admin/billing";
import { customerChoices } from "@/lib/admin/customers";
import { itemChoices, listItemsWithStock } from "@/lib/admin/inventory";
import { toInput } from "@/lib/admin/money";
import { billNumber, getSettings } from "@/lib/admin/settings";

export const metadata: Metadata = { title: "Edit bill" };

export default async function EditBillPage({ params }: PageProps<"/admin/bills/[id]/edit">) {
  const { biz, t, can } = await requirePage("billing.change");
  const id = await idParam(params);
  const found = id ? await getInvoice(biz, id) : null;
  if (!found) notFound();
  const { invoice: v, lines } = found;
  if (v.state === "deleted" || v.state === "cancelled") redirect(`/admin/bills/${id}`);
  const [items, customers, settings] = await Promise.all([listItemsWithStock(biz), customerChoices(biz), getSettings(biz)]);
  return (
    <div className="max-w-3xl">
      <PageTitle back={{ href: `/admin/bills/${id}`, label: billNumber(settings.prefix, v.number) }} title={t("Edit bill")} />
      <Card>
        <BillForm
          items={itemChoices(items)}
          customers={customers}
          asks={!can("admin")}
          bill={{
            id, customer: { id: v.customerId, name: v.customer, phone: v.phone }, date: v.date, bookingId: v.bookingId, orderId: v.orderId, discount: toInput(v.discount), extra: toInput(v.extra),
            extraLabel: v.extraLabel, taxRate: String(v.taxRate), notes: v.notes, lines: lines.map((l) => ({ itemId: l.itemId, description: l.description, qty: String(l.qty), unit: l.unit, rate: toInput(l.rate) })),
          }}
        />
      </Card>
    </div>
  );
}
