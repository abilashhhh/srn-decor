import type { Metadata } from "next";
import { Choose, Field, PhotoForm, Submit, TextArea } from "@/components/admin/forms";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { bizName } from "@/lib/admin/permissions";
import { billNumber, getSettings } from "@/lib/admin/settings";

export const metadata: Metadata = { title: "Business details" };

export default async function BusinessPage() {
  const { biz, t } = await requirePage("admin");
  const s = await getSettings(biz);
  return (
    <div className="max-w-2xl">
      <PageTitle back={{ href: "/admin/settings", label: t("Settings") }} title={t("Business details")} description={`${t(bizName[biz])} · ${t("Printed on bills and receipts.")}`} />
      <Card>
        <PhotoForm key={biz} op="settings.save" logo photoUrl={s.logo ? `/admin/picture/logo/${biz}?v=${encodeURIComponent(s.logo)}` : null}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="name" label={t("Business name")} defaultValue={s.name} required />
            <Field name="phone" label={t("Phone")} type="tel" defaultValue={s.phone} />
            <Field name="email" label={t("Email")} type="email" defaultValue={s.email} />
            <Field name="gstin" label="GSTIN" defaultValue={s.gstin} />
          </div>
          <TextArea name="address" label={t("Address")} defaultValue={s.address} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="prefix" label={t("Bill number starts with")} hint={t("Bills will be numbered {number}", { number: billNumber(s.prefix, 1) })} defaultValue={s.prefix} />
            <Field name="taxRate" label={`${t("Usual tax")} (%)`} inputMode="decimal" defaultValue={s.taxRate} />
            <Choose name="billLang" label={t("Language on bills")} defaultValue={s.billLang} options={[{ value: "en", label: "English" }, { value: "ml", label: "മലയാളം" }]} />
            <Field name="colour" label={t("Bill colour")} type="color" defaultValue={s.colour} />
            <Field name="upi" label={t("UPI ID")} defaultValue={s.upi} />
          </div>
          <TextArea name="bank" label={t("Bank details")} defaultValue={s.bank} />
          <TextArea name="terms" label={t("Terms, at the bottom of the bill")} defaultValue={s.terms} />
          <Submit>{t("Save")}</Submit>
        </PhotoForm>
      </Card>
    </div>
  );
}
