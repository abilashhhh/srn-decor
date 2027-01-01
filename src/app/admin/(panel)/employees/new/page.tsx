import type { Metadata } from "next";
import { EmployeeForm } from "@/components/admin/employee-form";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add employee" };

export default async function NewEmployeePage() {
  const { biz, t } = await requirePage("admin");
  return (
    <div className="max-w-3xl">
      <PageTitle back={{ href: "/admin/employees", label: t("Employees") }} title={t("Add employee")} />
      <Card><EmployeeForm biz={biz} t={t} /></Card>
    </div>
  );
}
