import type { Metadata } from "next";
import Form from "next/form";
import { ItemPhoto } from "@/components/admin/item-photo";
import { param } from "@/components/admin/parts";
import { SearchList } from "@/components/admin/search";
import { adminButton, Chips, input, label, PageTitle, RowLink } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { categoriesOf, listItemsWithStock } from "@/lib/admin/inventory";
import { addDays, formatRange, isIsoDate, today } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Availability" };

export default async function AvailabilityPage({ searchParams }: PageProps<"/admin/availability">) {
  const { t } = await requirePage("inventory.view", "decor");
  const sp = await searchParams;
  const date = today();
  const start = isIsoDate(sp.from) ? sp.from : date;
  const end = isIsoDate(sp.to) && sp.to >= start ? sp.to : start;
  const onlyFree = sp.free === "1";
  const all = await listItemsWithStock("decor", { start, end });
  const categories = categoriesOf(all);
  const category = categories.includes(param(sp.category)) ? param(sp.category) : "";
  const items = all.filter((i) => (!category || i.category === category) && (!onlyFree || i.available > 0));
  const quick = [
    { label: t("Today"), from: date, to: date },
    { label: t("Tomorrow"), from: addDays(date, 1), to: addDays(date, 1) },
    { label: t("This weekend"), ...weekend(date) },
    { label: t("Next 7 days"), from: date, to: addDays(date, 6) },
  ];
  const href = (patch: Record<string, string>) => `/admin/availability?${new URLSearchParams(Object.entries({ from: start, to: end, category, free: onlyFree ? "1" : "", ...patch }).filter(([, v]) => v))}`;

  return (
    <>
      <PageTitle title={t("Availability")} description={t("Free on {dates}", { dates: formatRange(start, end) })} />
      <Form action="/admin/availability" className="mb-4 grid grid-cols-2 gap-3 rounded-2xl border border-hair bg-surface p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        {category && <input type="hidden" name="category" value={category} />}
        {onlyFree && <input type="hidden" name="free" value="1" />}
        <label className="min-w-0"><span className={label}>{t("From")}</span><input key={start} type="date" name="from" defaultValue={start} className={input} /></label>
        <label className="min-w-0"><span className={label}>{t("Until")}</span><input key={end} type="date" name="to" defaultValue={end} className={input} /></label>
        <button type="submit" className={adminButton({ className: "col-span-2 sm:col-span-1" })}>{t("Check")}</button>
      </Form>
      <SearchList
        key={`${start}${end}${category}${onlyFree}`}
        placeholder={t("Search in English or Malayalam")}
        rows={items.map((i) => ({
          key: i.id,
          search: [i.name, i.nameMl, i.aliases, i.category, i.location],
          node: (
            <RowLink
              href={`/admin/inventory/${i.id}`}
              lead={<ItemPhoto itemId={i.id} version={i.imageVersion} name={i.name} size={48} />}
              title={i.name}
              sub={[i.nameMl, t("{n} booked of {total}", { n: i.booked, total: i.total - i.repair })].filter(Boolean).join(" · ")}
              right={
                <>
                  <span className={cn("block text-[1.375rem] leading-tight font-bold tabular-nums", i.available <= 0 && "text-danger")}>{Math.max(0, i.available)}</span>
                  <span className="text-[0.8125rem] text-fg-2">{i.unit}</span>
                </>
              }
            />
          ),
        }))}
      >
        <Chips label={t("Dates")} items={[...quick.map((q) => ({ href: href({ from: q.from, to: q.to }), label: q.label, active: q.from === start && q.to === end })), { href: href({ free: onlyFree ? "" : "1" }), label: t("Only free"), active: onlyFree }]} />
        {categories.length > 1 && <Chips label={t("Category")} items={["", ...categories].map((c) => ({ href: href({ category: c }), label: c || t("All categories"), active: c === category }))} />}
      </SearchList>
    </>
  );
}

/** The coming Saturday and Sunday (or this one, if it's already the weekend). */
function weekend(date: string) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  const from = addDays(date, day === 0 ? -1 : 6 - day);
  return { from: day === 0 ? date : from, to: addDays(from, 1) };
}
