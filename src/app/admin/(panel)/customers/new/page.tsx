import type { Metadata } from "next";
import { CustomerForm } from "@/components/admin/customer-form";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add customer" };

export default async function NewCustomerPage() {
  const { t } = await requirePage("bookings.create");
  return (
    <div className="max-w-3xl">
      <PageTitle back={{ href: "/admin/customers", label: t("Customers") }} title={t("Add customer")} />
      <Card><CustomerForm asks={false} t={t} /></Card>
    </div>
  );
}
