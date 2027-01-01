import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, IndianRupee, KeyRound, Pencil, Phone, UserPlus } from "lucide-react";
import { formatIn } from "@/components/admin/calendar";
import { EmployeeForm } from "@/components/admin/employee-form";
import { ActionForm, Field, Money, PayMethod, Submit } from "@/components/admin/forms";
import { DeletedNotice, DeleteForm, HistoryCard, idParam, param } from "@/components/admin/parts";
import { AccountForm, EditDay, PayWage, ResetPassword } from "@/components/admin/people";
import { clockText, hours, PersonPhoto } from "@/components/admin/person";
import { adminButton, Badge, Card, Facts, Nothing, PageTitle, Reveal, Stat, Stats, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { rupees } from "@/lib/admin/money";
import { getAccount, historyOf } from "@/lib/admin/oversight";
import { attendanceBetween, getEmployee, wagePayments } from "@/lib/admin/people";
import { bizName } from "@/lib/admin/permissions";
import { addDays, formatDay, today } from "@/lib/dates";
import { telLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Employee" };

export default async function EmployeePage({ params, searchParams }: PageProps<"/admin/employees/[id]">) {
  const { user, biz, t, lang } = await requirePage("admin");
  const id = await idParam(params);
  const e = id ? await getEmployee(biz, id) : null;
  if (!e) notFound();
  const now = today();
  const asked = param((await searchParams).month);
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(asked) && asked <= now.slice(0, 7) ? asked : now.slice(0, 7);
  const [from, next] = [`${month}-01`, addDays(`${month}-01`, 32).slice(0, 7)];
  const to = addDays(`${next}-01`, -1);
  const [days, paid, todays, account, history] = await Promise.all([
    attendanceBetween(biz, from, to, id), wagePayments(biz, from, to, id), attendanceBetween(biz, now, now, id), e.userId ? getAccount(e.userId) : null, historyOf("employee", id),
  ]);
  const methods = { cash: t("Cash"), upi: t("UPI"), bank: t("Bank transfer") } as Record<string, string>;
  const live = !e.deletedAt;
  const link = (m: string) => `/admin/employees/${id}?month=${m}`;

  return (
    <>
      <PageTitle
        back={{ href: "/admin/employees", label: t("Employees") }}
        title={<span className="flex items-center gap-3"><PersonPhoto id={id} version={e.photo} size={56} /><span className="min-w-0 break-words">{e.name}</span></span>}
        description={<span className="flex flex-wrap items-center gap-2">{[e.nameMl, e.code].filter(Boolean).join(" · ")}{!e.active && <Badge>{t("Not active")}</Badge>}</span>}
      />
      <DeletedNotice type="employee" id={id} at={e.deletedAt} t={t} admin />
      <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-5">
          <Stats>
            <Stat label={t("Left to pay")} value={rupees(e.pending)} tone={e.pending > 0 ? "bad" : "good"} />
            <Stat label={t("Daily wage")} value={rupees(e.dailyWage)} />
            <Stat label={t("Earned this month")} value={rupees(days.reduce((n, d) => n + d.wage, 0))} />
            <Stat label={t("Paid this month")} value={rupees(paid.reduce((n, p) => n + p.amount, 0))} />
          </Stats>

          {live && (
            <div className="grid items-start gap-2.5 sm:grid-cols-2">
              <Reveal label={t("Pay for today")} icon={IndianRupee} variant="primary"><PayWage key={todays[0]?.paid ?? 0} employeeId={id} workDate={now} date={now} wage={todays[0]?.wage ?? e.dailyWage} paid={todays[0]?.paid ?? 0} /></Reveal>
              {e.pending > 0 && (
                <Reveal label={t("Pay what is pending")} icon={IndianRupee}>
                  <ActionForm op="wage.settle" values={{ employeeId: id }}>
                    <p className="text-[0.9375rem] text-fg-2">{t("{amount} is pending. The oldest days are paid first.", { amount: rupees(e.pending) })}</p>
                    <Money name="amount" label={t("Paying now")} />
                    <PayMethod />
                    <div className="grid grid-cols-2 gap-3"><Field name="payDate" label={t("Paid on")} type="date" defaultValue={now} max={now} /><Field name="note" label={t("Notes")} /></div>
                    <Submit>{t("Save payment")}</Submit>
                  </ActionForm>
                </Reveal>
              )}
            </div>
          )}

          <Card
            title={formatIn(lang, from, { month: "long", year: "numeric" })}
            flush
            actions={
              <span className="flex gap-1">
                <Link href={link(addDays(from, -1).slice(0, 7))} scroll={false} aria-label={t("Previous")} className={adminButton({ variant: "secondary", size: "sm", className: "w-11 px-0" })}><ChevronLeft className="size-5" /></Link>
                {next <= now.slice(0, 7) && <Link href={link(next)} scroll={false} aria-label={t("Next")} className={adminButton({ variant: "secondary", size: "sm", className: "w-11 px-0" })}><ChevronRight className="size-5" /></Link>}
              </span>
            }
          >
            {days.length > 0 && (
              <p className="border-b border-hair bg-page px-4 py-3 text-[0.9375rem]">
                {t("Present")} {days.filter((d) => d.status === "present").length} · {t("Half day")} {days.filter((d) => d.status === "half").length} · {t("Absent")} {days.filter((d) => d.status === "absent").length} · {hours(t, days.reduce((n, d) => n + (d.minutes ?? 0), 0))}
              </p>
            )}
            {days.length ? (
              <ul className="divide-y divide-hair">
                {days.map((d) => (
                  <li key={d.id} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 font-semibold">{formatDay(d.date)} <Status of={`day.${d.status}`} t={t} /></p>
                        <p className="text-[0.875rem] text-fg-2">{[d.checkIn && `${clockText(d.checkIn)} – ${clockText(d.checkOut) || "?"}`, d.minutes != null && hours(t, d.minutes), d.note].filter(Boolean).join(" · ")}</p>
                      </div>
                      <div className="shrink-0 text-right tabular-nums"><b>{rupees(d.paid)}</b><span className="text-[0.875rem] text-fg-2"> / {rupees(d.wage)}</span>{d.pending > 0 && <span className="block text-[0.8125rem] text-danger">{t("{amount} due", { amount: rupees(d.pending) })}</span>}</div>
                    </div>
                    {live && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {d.pending > 0 && <Reveal label={t("Pay")} icon={IndianRupee}><PayWage key={d.paid} employeeId={id} workDate={d.date} date={now} wage={d.wage} paid={d.paid} /></Reveal>}
                        <Reveal label={t("Edit")} icon={Pencil}><EditDay key={JSON.stringify(d)} day={d} asks={false} /></Reveal>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : <Nothing>{t("No attendance this month.")}</Nothing>}
          </Card>

          <Card title={t("Wage payments")} flush>
            {paid.length ? (
              <ul className="divide-y divide-hair">
                {paid.map((p) => (
                  <li key={p.id} className="px-4 py-3">
                    <p className="flex justify-between gap-3"><span><b>{rupees(p.amount)}</b> · {methods[p.method]}</span><span className="text-fg-2">{formatDay(p.payDate)}</span></p>
                    <p className="mb-2 text-[0.875rem] text-fg-2">{[t("For {date}", { date: formatDay(p.workDate) }), p.note, p.by].filter(Boolean).join(" · ")}</p>
                    <DeleteForm op="wage.delete" id={p.id} label="Delete payment" t={t} asks={false} />
                  </li>
                ))}
              </ul>
            ) : <Nothing>{t("No payments this month.")}</Nothing>}
          </Card>
          <HistoryCard entries={history} t={t} lang={lang} />
        </div>

        <div className="min-w-0 space-y-3">
          <Card>
            <Facts items={[[t("Phone"), e.phone && <a href={telLink(e.phone)} className="inline-flex items-center gap-1.5 underline"><Phone className="size-4" /> {e.phone}</a>], [t("Address"), e.address], [t("Works for"), e.business === "both" ? t("Both businesses") : t(bizName[e.business])], [t("Joined on"), formatDay(e.joined)], [t("Notes"), e.notes]]} />
          </Card>
          {live && (
            <>
              <Card title={t("Portal access")}>
                {account ? (
                  <div className="space-y-3">
                    <Facts items={[[t("Username"), account.username], [t("Role"), account.role === "admin" ? t("Main Admin") : t("Staff")], [t("Status"), <Badge key="s" tone={account.active ? "green" : "neutral"}>{account.active ? t("Active") : t("Not active")}</Badge>]]} />
                    <Reveal label={t("Change access")} icon={Pencil}><AccountForm key={JSON.stringify(account)} account={account} self={account.id === user.id} /></Reveal>
                    <Reveal label={t("Reset password")} icon={KeyRound}><ResetPassword id={account.id} /></Reveal>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-[0.9375rem] text-fg-2">{t("This person can't sign in to the portal.")}</p>
                    <Reveal label={t("Enable portal access")} icon={UserPlus} variant="primary"><AccountForm employee={{ id, name: e.name, business: e.business }} /></Reveal>
                  </div>
                )}
              </Card>
              <Reveal label={t("Edit details")} icon={Pencil}><EmployeeForm employee={e} biz={biz} t={t} /></Reveal>
              <DeleteForm op="employee.delete" id={id} label="Delete" t={t} asks={false} note="Deleted records are kept and can be restored by an admin." />
            </>
          )}
        </div>
      </div>
    </>
  );
}
