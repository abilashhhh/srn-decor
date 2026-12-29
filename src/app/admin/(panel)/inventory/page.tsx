import type { Metadata } from "next";
import Link from "next/link";
import { Download, Plus, Search, Upload } from "lucide-react";
import { listCategories, listItemsWithStock, type ItemWithStock } from "@/lib/admin/inventory";
import { cn } from "@/lib/utils";
import { adminButton, Badge, EmptyState, input, PageTitle, StockBar } from "@/components/admin/ui";
import { ItemPhoto } from "@/components/admin/item-photo";

export const metadata: Metadata = { title: "Inventory" };

const filters = [
  { value: "", label: "All" },
  { value: "free", label: "Available now" },
  { value: "out", label: "Out at events" },
  { value: "repair", label: "In repair" },
  { value: "low", label: "Low stock" },
  { value: "archived", label: "Archived" },
] as const;

function matches(item: ItemWithStock, status: string) {
  switch (status) {
    case "free":
      return item.available > 0;
    case "out":
      return item.out > 0;
    case "repair":
      return item.repair > 0;
    case "low":
      return item.low;
    default:
      return true;
  }
}

function param(v: string | string[] | undefined) {
  return typeof v === "string" ? v : "";
}

export default async function InventoryPage({ searchParams }: PageProps<"/admin/inventory">) {
  const sp = await searchParams;
  const q = param(sp.q);
  const category = param(sp.category);
  const status = param(sp.status);

  const [all, categories] = await Promise.all([
    listItemsWithStock({ q, category, archived: status === "archived" }),
    listCategories(),
  ]);
  const items = all.filter((i) => matches(i, status));
  const hasFilters = Boolean(q || category || status);

  const link = (patch: Record<string, string>) => {
    const params = new URLSearchParams({ q, category, status, ...patch });
    for (const [k, v] of [...params]) if (!v) params.delete(k);
    const s = params.toString();
    return `/admin/inventory${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageTitle
        title="Inventory"
        description="Everything you own, what's free today, what's out at events and what's in repair."
        actions={
          <>
            <Link href="/admin/inventory/new" className={adminButton()}>
              <Plus className="size-4" /> Add item
            </Link>
            <Link href="/admin/inventory/import" className={adminButton({ variant: "secondary" })}>
              <Upload className="size-4" /> Import
            </Link>
            <a href="/admin/inventory-export" download className={adminButton({ variant: "secondary" })}>
              <Download className="size-4" /> Export
            </a>
          </>
        }
      />

      <form className="mb-4 grid gap-2 sm:grid-cols-[1fr_14rem_auto]" role="search">
        <input type="hidden" name="status" value={status} />
        <label className="relative">
          <span className="sr-only">Search items</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-2" />
          <input name="q" defaultValue={q} placeholder="Search by name or location" className={cn(input, "pl-9")} />
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select name="category" defaultValue={category} className={input}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={adminButton({ variant: "secondary" })}>
          Filter
        </button>
      </form>

      <nav aria-label="Stock status" className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={link({ status: f.value })}
            aria-current={status === f.value ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              status === f.value ? "border-brand bg-brand text-on-brand" : "border-edge text-fg-2 hover:border-brand",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        hasFilters ? (
          <EmptyState title="Nothing matches" actions={<Link href="/admin/inventory" className={adminButton({ variant: "secondary" })}>Clear filters</Link>}>
            Try a different search or filter.
          </EmptyState>
        ) : (
          <EmptyState
            title="Your inventory is empty"
            actions={
              <>
                <Link href="/admin/inventory/import" className={adminButton()}>Import your list</Link>
                <Link href="/admin/inventory/new" className={adminButton({ variant: "secondary" })}>Add one item</Link>
              </>
            }
          >
            Import your existing list from Excel or Google Sheets, or add items one at a time.
          </EmptyState>
        )
      ) : (
        <>
          <p className="mb-3 text-[0.8125rem] text-fg-2">
            {items.length} item{items.length === 1 ? "" : "s"} · {items.reduce((s, i) => s + i.total, 0).toLocaleString("en-IN")} pieces
          </p>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-hair bg-surface md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-hair bg-tint text-left text-[0.8125rem] tracking-wide text-fg-2 uppercase">
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 text-right font-semibold">Owned</th>
                  <th className="px-4 py-3 font-semibold">Available today</th>
                  <th className="px-4 py-3 text-right font-semibold">Out</th>
                  <th className="px-4 py-3 text-right font-semibold">Repair</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hair">
                {items.map((item) => (
                  <tr key={item.id} className="group hover:bg-page">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-3">
                        <ItemPhoto itemId={item.id} version={item.imageVersion} name={item.name} size={44} />
                        <span className="min-w-0">
                          <Link href={`/admin/inventory/${item.id}`} className="font-medium text-fg group-hover:underline">
                            {item.name}
                          </Link>
                          <span className="mt-0.5 flex items-center gap-2 text-[0.8125rem] text-fg-2">
                            {item.location || "—"}
                            {item.low && <Badge tone="gold">Low stock</Badge>}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-fg">{item.category}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {item.total} <span className="text-[0.8125rem] text-fg-2">{item.unit}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("font-semibold tabular-nums", item.available <= 0 ? "text-danger" : "text-fg")}>
                        {item.available < 0 ? `${Math.abs(item.available)} short` : item.available}
                      </span>
                      <StockBar available={item.available} total={item.total - item.repair} />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{item.out || <span className="text-fg-2">—</span>}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{item.repair || <span className="text-fg-2">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phone cards */}
          <ul className="space-y-2 md:hidden">
            {items.map((item) => (
              <li key={item.id}>
                <Link href={`/admin/inventory/${item.id}`} className="block rounded-2xl border border-hair bg-surface p-4 active:bg-page">
                  <span className="flex items-start justify-between gap-3">
                    <ItemPhoto itemId={item.id} version={item.imageVersion} name={item.name} size={52} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-fg">{item.name}</span>
                      <span className="block text-[0.8125rem] text-fg-2">
                        {item.category}
                        {item.location && ` · ${item.location}`}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className={cn("block text-2xl leading-none font-medium tabular-nums", item.available <= 0 ? "text-danger" : "text-fg")}>
                        {Math.max(0, item.available)}
                      </span>
                      <span className="text-xs text-fg-2">free of {item.total}</span>
                    </span>
                  </span>
                  {(item.out > 0 || item.repair > 0 || item.low) && (
                    <span className="mt-3 flex flex-wrap gap-1.5">
                      {item.out > 0 && <Badge tone="gold">{item.out} out</Badge>}
                      {item.repair > 0 && <Badge>{item.repair} in repair</Badge>}
                      {item.low && <Badge tone="red">Low stock</Badge>}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
