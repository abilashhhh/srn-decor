import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Balance, param } from "@/components/admin/parts";
import { SearchList } from "@/components/admin/search";
import { adminButton, Chips, EmptyState, PageTitle, RowLink, Stat, Stats } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { requirePage } from "@/lib/admin/auth";
import { listCustomers } from "@/lib/admin/customers";
import { rupees } from "@/lib/admin/money";
import { reminderText } from "@/lib/admin/reminder";
import { getSettings } from "@/lib/admin/settings";
import { formatDay } from "@/lib/dates";
import { whatsappTo } from "@/lib/utils";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  const { biz, t, can } = await requirePage("customers.view");
  const money = can("customers.money");
  const dues = money && param((await searchParams).show) === "dues";
  const [all, settings] = await Promise.all([listCustomers(biz), getSettings(biz)]);
  const owing = all.filter((c) => c.balance > 0);
  const shown = dues ? [...owing].sort((a, b) => b.balance - a.balance) : all;
  const chips = money && <Chips label={t("Customers")} items={[{ href: "/admin/customers", label: t("All"), active: !dues }, { href: "/admin/customers?show=dues", label: `${t("To collect")} ${owing.length}`, active: dues }]} />;

  return (
    <>
      <PageTitle title={t("Customers")} actions={can("bookings.create") && <Link href="/admin/customers/new" className={adminButton()}><Plus className="size-5" /> {t("Add customer")}</Link>} />
      {dues && <div className="mb-4"><Stats><Stat label={t("Total to collect")} value={rupees(owing.reduce((n, c) => n + c.balance, 0))} tone="warn" /><Stat label={t("Customers")} value={owing.length} /></Stats></div>}
      {shown.length === 0 ? (
        <>{chips}<EmptyState title={dues ? t("Nobody owes anything") : t("No customers yet")}>{!dues && t("They are added by themselves when you make a booking, order or bill.")}</EmptyState></>
      ) : (
        <SearchList
          key={String(dues)}
          placeholder={t("Search name or phone")}
          rows={shown.map((c) => ({
            key: c.id,
            search: [c.name, c.nameMl, c.aliases, c.phone, c.address],
            node: (
              <div>
                <RowLink
                  href={`/admin/customers/${c.id}`}
                  title={c.name}
                  sub={[c.nameMl, c.phone, dues && c.oldestDue && t("since {date}", { date: formatDay(c.oldestDue) })].filter(Boolean).join(" · ")}
                  right={money && (c.billed || c.received) ? <Balance amount={c.balance} t={t} /> : undefined}
                />
                {dues && c.phone && (
                  <div className="px-4 pb-3">
                    <a href={whatsappTo(c.phone, reminderText(settings, c))} target="_blank" rel="noopener noreferrer" className={adminButton({ variant: "secondary", size: "sm" })}><WhatsAppIcon className="size-5" /> {t("Send reminder")}</a>
                  </div>
                )}
              </div>
            ),
          }))}
        >
          {chips}
        </SearchList>
      )}
    </>
  );
}
