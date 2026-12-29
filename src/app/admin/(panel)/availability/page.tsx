import type { Metadata } from "next";
import Link from "next/link";
import { listCategories, listItemsWithStock } from "@/lib/admin/inventory";
import { addDays, formatRange, isIsoDate, today } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { adminButton, EmptyState, input, label, PageTitle, StockBar } from "@/components/admin/ui";
import { ItemPhoto } from "@/components/admin/item-photo";

export const metadata: Metadata = { title: "Availability" };

export default async function AvailabilityPage({ searchParams }: PageProps<"/admin/availability">) {
  const sp = await searchParams;
  const date = today();
  const start = isIsoDate(sp.from) ? sp.from : date;
  const end = isIsoDate(sp.to) && sp.to >= start ? sp.to : start;
  const category = typeof sp.category === "string" ? sp.category : "";
  const onlyFree = sp.free === "1";

  const [items, categories] = await Promise.all([listItemsWithStock({ start, end, category }), listCategories()]);
  const shown = onlyFree ? items.filter((i) => i.available > 0) : items;
  const quick = [
    { label: "Today", from: date, to: date },
    { label: "Tomorrow", from: addDays(date, 1), to: addDays(date, 1) },
    { label: "This weekend", ...weekend(date) },
    { label: "Next 7 days", from: date, to: addDays(date, 6) },
  ];

  return (
    <>
      <PageTitle
        title="Availability"
        description={`What's free ${start === date && end === date ? "right now" : `for ${formatRange(start, end)}`} — after reservations, stock out at events and repairs.`}
      />

      <form className="mb-4 grid gap-3 rounded-2xl border border-hair bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        <label>
          <span className={label}>From</span>
          <input type="date" name="from" defaultValue={start} className={input} />
        </label>
        <label>
          <span className={label}>Until</span>
          <input type="date" name="to" defaultValue={end} className={input} />
        </label>
        <label>
          <span className={label}>Category</span>
          <select name="category" defaultValue={category} className={input}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-fg">
            <input type="checkbox" name="free" value="1" defaultChecked={onlyFree} className="size-4 accent-brand" />
            Only free
          </label>
          <button type="submit" className={adminButton()}>
            Check
          </button>
        </div>
      </form>

      <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {quick.map((r) => {
          const active = r.from === start && r.to === end;
          return (
            <Link
              key={r.label}
              href={`/admin/availability?from=${r.from}&to=${r.to}${category ? `&category=${encodeURIComponent(category)}` : ""}`}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                active ? "border-brand bg-brand text-on-brand" : "border-edge text-fg-2 hover:border-brand",
              )}
            >
              {r.label}
            </Link>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <EmptyState title={items.length ? "Nothing free on these dates" : "No items yet"}>
          {items.length ? "Every item is fully booked or in repair for this range." : "Add stock in Inventory to see availability."}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-hair bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-hair bg-tint text-left text-[0.8125rem] tracking-wide text-fg-2 uppercase">
                <th className="px-4 py-3 font-semibold">Item</th>
                <th className="hidden px-4 py-3 text-right font-semibold sm:table-cell">Usable</th>
                <th className="hidden px-4 py-3 text-right font-semibold sm:table-cell">Booked</th>
                <th className="px-4 py-3 text-right font-semibold">Free</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hair">
              {shown.map((item) => {
                const usable = item.total - item.repair;
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-3">
                        <ItemPhoto itemId={item.id} version={item.imageVersion} name={item.name} size={40} />
                        <span className="min-w-0">
                          <Link href={`/admin/inventory/${item.id}`} className="font-medium text-fg hover:underline">
                            {item.name}
                          </Link>
                          <span className="block text-[0.8125rem] text-fg-2">
                            {item.category}
                            <span className="sm:hidden">
                              {" "}
                              · {item.booked} booked of {usable}
                            </span>
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell">{usable}</td>
                    <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell">{item.booked || <span className="text-fg-2">—</span>}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn("text-xl font-medium tabular-nums", item.available <= 0 ? "text-danger" : "text-fg")}>
                        {Math.max(0, item.available)}
                      </span>{" "}
                      <span className="text-[0.8125rem] text-fg-2">{item.unit}</span>
                      <span className="flex justify-end">
                        <StockBar available={item.available} total={usable} />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** The coming Saturday–Sunday (or this one, if it's already the weekend). */
function weekend(date: string) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  const toSaturday = day === 0 ? -1 : 6 - day;
  const from = addDays(date, toSaturday);
  return { from: day === 0 ? date : from, to: addDays(from, 1) };
}
