import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Plus } from "lucide-react";
import { PersonPhoto } from "@/components/admin/person";
import { SearchList } from "@/components/admin/search";
import { adminButton, Badge, EmptyState, PageTitle, RowLink, Stat, Stats } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { rupees } from "@/lib/admin/money";
import { attendanceBetween, listEmployees, wagePayments } from "@/lib/admin/people";
import { today } from "@/lib/dates";

export const metadata: Metadata = { title: "Employees" };

export default async function EmployeesPage() {
  const { biz, t } = await requirePage("admin");
  const now = today();
  const start = `${now.slice(0, 7)}-01`;
  const [employees, paid, month] = await Promise.all([listEmployees(biz), wagePayments(biz, start, now), attendanceBetween(biz, start, now)]);
  const sum = (list: { amount: number }[]) => list.reduce((n, p) => n + p.amount, 0);
  return (
    <>
      <PageTitle
        title={t("Employees")}
        actions={<><Link href="/admin/employees/new" className={adminButton()}><Plus className="size-5" /> {t("Add employee")}</Link><Link href="/admin/attendance" className={adminButton({ variant: "secondary" })}><Clock className="size-5" /> {t("Attendance")}</Link></>}
      />
      {employees.length === 0 ? <EmptyState title={t("No employees yet")} /> : (
        <>
          <div className="mb-4">
            <Stats>
              <Stat label={t("Paid today")} value={rupees(sum(paid.filter((p) => p.payDate === now)))} />
              <Stat label={t("Paid this month")} value={rupees(sum(paid))} />
              <Stat label={t("Wages earned this month")} value={rupees(month.reduce((n, d) => n + d.wage, 0))} />
              <Stat label={t("Left to pay, all time")} value={rupees(employees.reduce((n, e) => n + e.pending, 0))} tone="warn" />
            </Stats>
          </div>
          <SearchList
            placeholder={t("Search name or phone")}
            rows={employees.map((e) => ({
              key: e.id,
              search: [e.name, e.nameMl, e.phone, e.code],
              node: (
                <RowLink
                  href={`/admin/employees/${e.id}`}
                  lead={<PersonPhoto id={e.id} version={e.photo} size={48} />}
                  title={e.name}
                  sub={[e.nameMl, e.code, e.phone].filter(Boolean).join(" · ")}
                  badges={!e.active || e.userId || e.business === "both" ? <>{!e.active && <Badge>{t("Not active")}</Badge>}{e.business === "both" && <Badge tone="blue">{t("Both businesses")}</Badge>}{e.userId && <Badge tone="green">{t("Has login")}</Badge>}</> : undefined}
                  right={e.pending > 0 ? <><b className="block text-danger tabular-nums">{rupees(e.pending)}</b><span className="text-[0.8125rem] text-fg-2">{t("to pay")}</span></> : <span className="text-[0.875rem] text-fg-2">{t("{amount} a day", { amount: rupees(e.dailyWage) })}</span>}
                />
              ),
            }))}
          />
        </>
      )}
    </>
  );
}
