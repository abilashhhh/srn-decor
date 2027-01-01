import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Download, Plus, Upload } from "lucide-react";
import { ItemPhoto } from "@/components/admin/item-photo";
import { param } from "@/components/admin/parts";
import { SearchList } from "@/components/admin/search";
import { adminButton, Badge, Chips, EmptyState, PageTitle, RowLink } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import type { K } from "@/lib/admin/i18n";
import { categoriesOf, listItemsWithStock, type ItemWithStock } from "@/lib/admin/inventory";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inventory" };

const views: { value: string; label: K; scaffLabel?: K; only?: "scaff"; show: (i: ItemWithStock) => boolean }[] = [
  { value: "", label: "All", show: () => true },
  { value: "free", label: "Available", show: (i) => i.available > 0 },
  { value: "out", label: "Out at events", scaffLabel: "With customers", show: (i) => i.out > 0 },
  { value: "low", label: "Low stock", show: (i) => i.low },
  { value: "damaged", label: "Damaged", only: "scaff", show: (i) => i.damaged > 0 },
  { value: "repair", label: "In repair", show: (i) => i.repair > 0 },
  { value: "lost", label: "Lost", show: (i) => i.lost > 0 },
  { value: "archived", label: "Archived", show: () => true },
];

export default async function InventoryPage({ searchParams }: PageProps<"/admin/inventory">) {
  const { biz, t, can } = await requirePage("inventory.view");
  const sp = await searchParams;
  const view = views.find((v) => v.value === param(sp.status)) ?? views[0];
  const all = await listItemsWithStock(biz, { archived: view.value === "archived" });
  const categories = categoriesOf(all);
  const category = categories.includes(param(sp.category)) ? param(sp.category) : "";
  const items = all.filter((i) => view.show(i) && (!category || i.category === category));
  const href = (patch: { status?: string; category?: string }) => {
    const q = new URLSearchParams(Object.entries({ status: view.value, category, ...patch }).filter(([, v]) => v));
    return `/admin/inventory${q.size ? `?${q}` : ""}`;
  };
  const pieces = items.reduce((n, i) => n + i.total, 0);

  return (
    <>
      <PageTitle
        title={t("Inventory")}
        description={t("{items} items, {pieces} pieces", { items: items.length, pieces: pieces.toLocaleString("en-IN") })}
        actions={
          <>
            {can("inventory.change") && <Link href="/admin/inventory/new" className={adminButton()}><Plus className="size-5" /> {t("Add item")}</Link>}
            {biz === "decor" && <Link href="/admin/availability" className={adminButton({ variant: "secondary" })}><CalendarCheck className="size-5" /> {t("Check dates")}</Link>}
          </>
        }
      />
      {all.length === 0 && !view.value ? (
        <EmptyState
          title={t("No items yet")}
          actions={can("admin") && <Link href="/admin/inventory/import" className={adminButton({ variant: "secondary" })}><Upload className="size-5" /> {t("Import a list")}</Link>}
        >
          {t("Add items one by one, or bring your whole list from Excel.")}
        </EmptyState>
      ) : (
        <SearchList
          key={`${view.value}|${category}`}
          placeholder={t("Search in English or Malayalam")}
          rows={items.map((i) => ({
            key: i.id,
            search: [i.name, i.nameMl, i.aliases, i.category, i.location],
            node: (
              <RowLink
                href={`/admin/inventory/${i.id}`}
                lead={<ItemPhoto itemId={i.id} version={i.imageVersion} name={i.name} size={52} />}
                title={i.name}
                sub={[i.nameMl, i.category, i.location].filter(Boolean).join(" · ")}
                badges={
                  i.out > 0 || i.repair > 0 || i.damaged > 0 || i.low ? (
                    <>
                      {i.out > 0 && <Badge tone="gold">{t("{n} out", { n: i.out })}</Badge>}
                      {i.damaged > 0 && <Badge tone="red">{t("{n} damaged", { n: i.damaged })}</Badge>}
                      {i.repair > 0 && <Badge>{t("{n} in repair", { n: i.repair })}</Badge>}
                      {i.low && <Badge tone="red">{t("Low stock")}</Badge>}
                    </>
                  ) : undefined
                }
                right={
                  <>
                    <span className={cn("block text-[1.375rem] leading-tight font-bold tabular-nums", i.available <= 0 && "text-danger")}>{Math.max(0, i.available)}</span>
                    <span className="text-[0.8125rem] text-fg-2">{t("free of {n}", { n: i.total })}</span>
                  </>
                }
              />
            ),
          }))}
        >
          <Chips label={t("Stock")} items={views.filter((v) => !v.only || v.only === biz).map((v) => ({ href: href({ status: v.value }), label: t((biz === "scaff" && v.scaffLabel) || v.label), active: v === view }))} />
          {categories.length > 1 && (
            <Chips label={t("Category")} items={["", ...categories].map((c) => ({ href: href({ category: c }), label: c || t("All categories"), active: c === category }))} />
          )}
        </SearchList>
      )}
      <div className="no-print mt-6 flex flex-wrap gap-2">
        {can("admin") && <Link href="/admin/inventory/import" className={adminButton({ variant: "ghost", size: "sm" })}><Upload className="size-5" /> {t("Import a list")}</Link>}
        <a href="/admin/inventory-export" download className={adminButton({ variant: "ghost", size: "sm" })}><Download className="size-5" /> {t("Download as CSV")}</a>
      </div>
    </>
  );
}
