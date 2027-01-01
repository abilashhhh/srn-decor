import { ActionForm, Field, Money, PayMethod, Submit } from "@/components/admin/forms";
import type { T } from "@/lib/admin/i18n";
import { toInput } from "@/lib/admin/money";
import { today } from "@/lib/dates";

/** Money received from a customer, all of it or a part. */
export function PaymentForm({ customerId, invoiceId, due, t }: { customerId: number; invoiceId?: number; due: number; t: T }) {
  return (
    <ActionForm op="payment.create" values={{ customerId, invoiceId }}>
      <div className="grid grid-cols-2 gap-3">
        <Money name="amount" label={t("Amount")} defaultValue={due > 0 ? toInput(due) : ""} />
        <Field name="date" label={t("Date")} type="date" defaultValue={today()} max={today()} />
      </div>
      <PayMethod />
      <Field name="note" label={t("Notes")} />
      <Submit>{t("Save payment")}</Submit>
    </ActionForm>
  );
}
