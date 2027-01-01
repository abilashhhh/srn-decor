import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { param } from "@/components/admin/parts";
import { SearchList } from "@/components/admin/search";
import { adminButton, Chips, EmptyState, PageTitle, RowLink, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { listInvoices, type BillView } from "@/lib/admin/billing";
import type { K } from "@/lib/admin/i18n";
import { rupees } from "@/lib/admin/money";
import { billNumber, getSettings } from "@/lib/admin/settings";
import { formatDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Bills" };

const views: { value: BillView; label: K; admin?: boolean }[] = [
  { value: "all", label: "All" }, { value: "due", label: "Not fully paid" }, { value: "paid", label: "Paid" }, { value: "cancelled", label: "Cancelled" }, { value: "deleted", label: "Deleted", admin: true },
];

export default async function BillsPage({ searchParams }: PageProps<"/admin/bills">) {
  const { biz, t, can } = await requirePage("billing.view");
  const admin = can("admin");
  const open = views.filter((v) => !v.admin || admin);
  const asked = param((await searchParams).show);
  const view = open.find((v) => v.value === asked)?.value ?? "all";
  const [bills, settings] = await Promise.all([listInvoices(biz, view, admin), getSettings(biz)]);
  const chips = <Chips label={t("Bills")} items={open.map((v) => ({ href: v.value === "all" ? "/admin/bills" : `/admin/bills?show=${v.value}`, label: t(v.label), active: v.value === view }))} />;
  return (
    <>
      <PageTitle title={t("Bills")} actions={can("billing.create") && <Link href="/admin/bills/new" className={adminButton()}><Plus className="size-5" /> {t("New bill")}</Link>} />
      {bills.length ? (
        <SearchList
          key={view}
          placeholder={t("Search customer or bill number")}
          rows={bills.map((v) => ({
            key: v.id,
            search: [v.customer, v.customerMl, v.aliases, v.phone, billNumber(settings.prefix, v.number), String(v.number)],
            node: (
              <RowLink
                href={`/admin/bills/${v.id}`}
                title={v.customer}
                sub={`${billNumber(settings.prefix, v.number)} · ${formatDay(v.date)}`}
                badges={<Status of={`bill.${v.state}`} t={t} />}
                right={<><b className="block tabular-nums">{rupees(v.total)}</b>{v.state === "partial" && <span className="text-[0.8125rem] text-danger">{t("{amount} due", { amount: rupees(v.total - v.paid) })}</span>}</>}
              />
            ),
          }))}
        >
          {chips}
        </SearchList>
      ) : <>{chips}<EmptyState title={t("No bills here")} /></>}
    </>
  );
}
