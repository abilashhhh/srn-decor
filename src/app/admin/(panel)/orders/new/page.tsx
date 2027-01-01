import type { Metadata } from "next";
import Link from "next/link";
import { OrderForm } from "@/components/admin/lines";
import { adminButton, Card, EmptyState, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { customerChoices, getCustomer } from "@/lib/admin/customers";
import { itemChoices, listItemsWithStock } from "@/lib/admin/inventory";
import { today } from "@/lib/dates";

export const metadata: Metadata = { title: "New order" };

export default async function NewOrderPage({ searchParams }: PageProps<"/admin/orders/new">) {
  const { t, can } = await requirePage("bookings.create", "scaff");
  const customerId = Number((await searchParams).customer) || 0;
  const [items, customers, customer] = await Promise.all([listItemsWithStock("scaff"), customerChoices("scaff"), customerId ? getCustomer("scaff", customerId) : null]);
  return (
    <div className="max-w-3xl">
      <PageTitle back={{ href: "/admin/orders", label: t("Orders") }} title={t("New order")} />
      {items.length ? (
        <Card><OrderForm items={itemChoices(items)} customers={customers} order={{ start: today(), ...(customer && { customer: { id: customer.id, name: customer.name, phone: customer.phone } }) }} /></Card>
      ) : (
        <EmptyState title={t("Add your stock first")} actions={can("inventory.change") && <Link href="/admin/inventory/new" className={adminButton()}>{t("Add item")}</Link>} />
      )}
    </div>
  );
}
