import type { Metadata } from "next";
import { ItemForm } from "@/components/admin/item-form";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { categoriesOf, listItemsWithStock, placesOf } from "@/lib/admin/inventory";

export const metadata: Metadata = { title: "Add item" };

export default async function NewItemPage() {
  const { biz, t, can } = await requirePage("inventory.change");
  const all = await listItemsWithStock(biz);
  return (
    <div className="max-w-3xl">
      <PageTitle back={{ href: "/admin/inventory", label: t("Inventory") }} title={t("Add item")} />
      <Card><ItemForm categories={categoriesOf(all)} places={placesOf(all)} biz={biz} asks={!can("admin")} t={t} /></Card>
    </div>
  );
}
