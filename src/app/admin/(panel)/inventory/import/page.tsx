import type { Metadata } from "next";
import { Download } from "lucide-react";
import { ActionForm, Field, Submit, TextArea } from "@/components/admin/forms";
import { adminButton, Card, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Import a list" };

const template = {
  decor: "name,malayalam,other_names,category,quantity,unit,location,min_qty,notes",
  scaff: "name,malayalam,other_names,category,quantity,unit,location,min_qty,rent_per_day,notes",
};

export default async function ImportPage() {
  const { biz, t } = await requirePage("admin");
  return (
    <div className="max-w-3xl space-y-4">
      <PageTitle back={{ href: "/admin/inventory", label: t("Inventory") }} title={t("Import a list")} description={t("Items with the same name are updated. New names are added.")} />
      <Card>
        <ActionForm op="item.import">
          <Field name="file" type="file" accept=".csv,text/csv,text/plain" label={t("CSV file")} />
          <TextArea name="text" label={t("Or paste rows from Excel or Google Sheets")} rows={6} />
          <Submit>{t("Import")}</Submit>
        </ActionForm>
      </Card>
      <Card title={t("Columns")}>
        <p className="font-mono text-[0.875rem] break-words">{template[biz].replaceAll(",", ", ")}</p>
        <p className="mt-2 text-[0.9375rem] text-fg-2">{t("Only the name is needed. The first row must have the column names.")}</p>
        <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${template[biz]}\n`)}`} download="srn-list.csv" className={adminButton({ variant: "secondary", size: "sm", className: "mt-3" })}>
          <Download className="size-5" /> {t("Download an empty list")}
        </a>
      </Card>
    </div>
  );
}
