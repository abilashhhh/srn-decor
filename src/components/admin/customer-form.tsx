import { ActionForm, Field, Reason, Submit, TextArea } from "@/components/admin/forms";
import type { Customer } from "@/lib/admin/customers";
import type { T } from "@/lib/admin/i18n";

export function CustomerForm({ customer: c, asks, t }: { customer?: Customer; asks: boolean; t: T }) {
  return (
    <ActionForm op={c ? "customer.update" : "customer.create"} values={{ id: c?.id }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label={t("Name")} defaultValue={c?.name} required />
        <Field name="nameMl" label={t("Malayalam name")} lang="ml" defaultValue={c?.nameMl} />
        <Field name="phone" label={t("Phone")} type="tel" defaultValue={c?.phone} />
        <Field name="aliases" label={t("Other names")} defaultValue={c?.aliases} />
      </div>
      <TextArea name="address" label={t("Address")} defaultValue={c?.address} />
      <TextArea name="notes" label={t("Notes")} defaultValue={c?.notes} />
      {asks && <><p className="font-medium text-gold-ink">{t("An admin has to approve this change first.")}</p><Reason /></>}
      <Submit>{asks ? t("Send for approval") : c ? t("Save") : t("Add customer")}</Submit>
    </ActionForm>
  );
}
