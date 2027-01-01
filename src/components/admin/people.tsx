"use client";

import { useState } from "react";
import { LogIn, LogOut } from "lucide-react";
import { ActionForm, Choose, Field, Money, Password, PayMethod, Pick, Reason, Submit, Tick } from "@/components/admin/forms";
import { useT } from "@/components/admin/i18n";
import { rupees, toInput, toPaise } from "@/lib/admin/money";
import { businesses, bizName, permissions, standardPermissions, type Biz, type Permission, type Role } from "@/lib/admin/permissions";

const clock = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date());

/** One tap to check in or out at this moment, or with another time if it was missed. */
export function MarkDay({ employeeId, date, now, checkedIn, started }: { employeeId: number; date: string; now: boolean; checkedIn: boolean; started: boolean }) {
  const t = useT();
  const [other, setOther] = useState(!now);
  const what = checkedIn ? "out" : "in";
  return (
    <ActionForm
      op="attendance.mark"
      values={{ employeeId, date }}
      className="space-y-3"
      prepare={(data) => {
        if (!other && !data.get("time")) data.set("time", clock());
      }}
    >
      {other && <Field name="time" type="time" label={checkedIn ? t("Check-out time") : t("Check-in time")} />}
      <div className="flex flex-wrap gap-2">
        <Submit name="what" value={what} className="min-h-14 flex-1 sm:w-auto">
          {checkedIn ? <LogOut className="size-5" /> : <LogIn className="size-5" />} {checkedIn ? t("Check out") : t("Check in")}
        </Submit>
        {!started && (
          <>
            <Submit name="what" value="present" variant="secondary" className="w-auto px-3">{t("Present")}</Submit>
            <Submit name="what" value="half" variant="secondary" className="w-auto px-3">{t("Half day")}</Submit>
            <Submit name="what" value="absent" variant="secondary" className="w-auto px-3">{t("Absent")}</Submit>
          </>
        )}
      </div>
      {now && !other && <button type="button" onClick={() => setOther(true)} className="min-h-10 text-[0.9375rem] font-medium text-brand underline">{t("Choose another time")}</button>}
    </ActionForm>
  );
}

/** Correcting a day that is already marked: always with a reason. */
export function EditDay({ day, asks }: { day: { id: number; status: string; checkIn: string; checkOut: string; wage: number; note: string }; asks: boolean }) {
  const t = useT();
  return (
    <ActionForm op="attendance.edit" values={{ id: day.id }}>
      <Pick name="status" defaultValue={day.status} options={[{ value: "present", label: t("Present") }, { value: "half", label: t("Half day") }, { value: "absent", label: t("Absent") }]} />
      <div className="grid grid-cols-2 gap-3">
        <Field name="checkIn" label={t("Check-in")} type="time" defaultValue={day.checkIn} />
        <Field name="checkOut" label={t("Check-out")} type="time" defaultValue={day.checkOut} />
      </div>
      {!asks && <Money name="wage" label={t("Wage for the day")} defaultValue={toInput(day.wage)} />}
      <Field name="note" label={t("Notes")} defaultValue={day.note} />
      {asks && <p className="font-medium text-gold-ink">{t("An admin has to approve this change first.")}</p>}
      <Reason />
      <Submit>{asks ? t("Send for approval") : t("Save")}</Submit>
    </ActionForm>
  );
}

/** What was actually paid for one day. It is typed in, never taken from the daily wage. */
export function PayWage({ employeeId, workDate, wage, paid, date }: { employeeId: number; workDate: string; wage: number; paid: number; date: string }) {
  const t = useT();
  const [due, setDue] = useState(toInput(wage));
  const [amount, setAmount] = useState("");
  const left = Math.max(0, (toPaise(due) || 0) - paid - (toPaise(amount) || 0));
  return (
    <ActionForm op="wage.pay" values={{ employeeId, workDate }} onDone={() => setAmount("")}>
      <div className="grid grid-cols-2 gap-3">
        <Money name="wage" label={t("Wage for the day")} value={due} onChange={(e) => setDue(e.target.value)} />
        <Money name="amount" label={t("Paying now")} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>
      <p className="text-[0.9375rem] text-fg-2">{paid > 0 && <>{t("Already paid")} {rupees(paid)} · </>}{t("Left to pay")} <b className="text-fg">{rupees(left)}</b></p>
      <PayMethod />
      <div className="grid grid-cols-2 gap-3">
        <Field name="payDate" label={t("Paid on")} type="date" defaultValue={date} max={date} />
        <Field name="note" label={t("Notes")} />
      </div>
      <Submit>{t("Save payment")}</Submit>
    </ActionForm>
  );
}

export type AccountValues = { id: number; name: string; username: string; role: Role; business: Biz | "both"; permissions: Permission[]; active: boolean };

/** A login for the portal: who, which business, and what they may do. */
export function AccountForm({ account, employee, self = false }: { account?: AccountValues; employee?: { id: number; name: string; business: Biz | "both" }; self?: boolean }) {
  const t = useT();
  const [role, setRole] = useState<Role>(account?.role ?? "staff");
  const chosen = account?.permissions ?? standardPermissions;
  const groups = [...new Set(permissions.map((p) => p.group))];
  return (
    <ActionForm op={account ? "user.update" : "user.create"} values={{ id: account?.id, ...(employee && !account && { employeeId: employee.id }) }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label={t("Name")} defaultValue={account?.name ?? employee?.name} required />
        <Field name="username" label={t("Username")} defaultValue={account?.username} autoCapitalize="none" autoComplete="off" spellCheck={false} hint={t("Used to sign in. Small letters and numbers, no spaces.")} required />
      </div>
      {!account && <Password name="password" label={t("First password")} hint={t("Use at least 8 characters")} autoComplete="new-password" />}
      <Pick name="role" label={t("Role")} defaultValue={role} onChange={(v) => setRole(v as Role)} options={[{ value: "staff", label: t("Staff") }, { value: "admin", label: t("Main Admin") }]} />
      <Choose name="business" label={t("Business")} defaultValue={account?.business ?? employee?.business ?? "both"} options={[...businesses.map((b) => ({ value: b, label: t(bizName[b]) })), { value: "both", label: t("Both businesses") }]} />
      {role === "admin" ? (
        <p className="rounded-xl bg-tint px-4 py-3 text-[0.9375rem]">{t("A Main Admin can see and do everything, in both businesses.")}</p>
      ) : (
        <fieldset>
          <legend className="mb-1 font-semibold">{t("What may they do?")}</legend>
          {groups.map((group) => (
            <div key={group} className="border-t border-hair py-2">
              <p className="text-[0.875rem] font-medium text-fg-2">{t(group)}</p>
              {permissions.filter((p) => p.group === group).map((p) => <Tick key={p.key} name="permissions[]" value={p.key} label={t(p.label)} defaultChecked={(chosen as string[]).includes(p.key)} />)}
            </div>
          ))}
        </fieldset>
      )}
      {account && (self ? <input type="hidden" name="active" value="1" /> : <Tick name="active" label={t("Account is active")} hint={t("Switch off to stop them signing in.")} defaultChecked={account.active} />)}
      <Submit>{account ? t("Save") : t("Create account")}</Submit>
    </ActionForm>
  );
}

export function ResetPassword({ id }: { id: number }) {
  const t = useT();
  return (
    <ActionForm op="user.password" values={{ id }}>
      <Password name="password" label={t("New password")} hint={t("Use at least 8 characters")} autoComplete="new-password" />
      <Submit>{t("Change password")}</Submit>
    </ActionForm>
  );
}
