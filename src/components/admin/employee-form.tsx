import { Choose, Field, Money, PhotoForm, Submit, TextArea, Tick } from "@/components/admin/forms";
import type { T } from "@/lib/admin/i18n";
import { toInput } from "@/lib/admin/money";
import type { Employee } from "@/lib/admin/people";
import { bizName, businesses, type Biz } from "@/lib/admin/permissions";

export function EmployeeForm({ employee: e, biz, t }: { employee?: Employee; biz: Biz; t: T }) {
  return (
    <PhotoForm op={e ? "employee.update" : "employee.create"} values={{ id: e?.id }} photoUrl={e?.photo ? `/admin/picture/employee/${e.id}?v=${encodeURIComponent(e.photo)}` : null}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label={t("Name")} defaultValue={e?.name} required />
        <Field name="nameMl" label={t("Malayalam name")} lang="ml" defaultValue={e?.nameMl} />
        <Field name="phone" label={t("Phone")} type="tel" defaultValue={e?.phone} />
        <Field name="code" label={t("Employee ID")} hint={e ? undefined : t("Leave empty to number automatically.")} defaultValue={e?.code} />
        <Money name="dailyWage" label={t("Daily wage")} defaultValue={e ? toInput(e.dailyWage) : ""} />
        <Field name="joined" label={t("Joined on")} type="date" defaultValue={e?.joined} />
        <Choose name="business" label={t("Works for")} defaultValue={e?.business ?? biz} options={[...businesses.map((b) => ({ value: b, label: t(bizName[b]) })), { value: "both", label: t("Both businesses") }]} className="sm:col-span-2" />
      </div>
      <TextArea name="address" label={t("Address")} defaultValue={e?.address} />
      <TextArea name="notes" label={t("Notes")} defaultValue={e?.notes} />
      <Tick name="active" label={t("Working here now")} defaultChecked={e?.active ?? true} />
      <Submit>{e ? t("Save") : t("Add employee")}</Submit>
    </PhotoForm>
  );
}
