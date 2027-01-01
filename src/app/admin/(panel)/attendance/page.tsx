import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import { formatIn } from "@/components/admin/calendar";
import { param, PendingNotice } from "@/components/admin/parts";
import { EditDay, MarkDay } from "@/components/admin/people";
import { clockText, hours, PersonPhoto } from "@/components/admin/person";
import { adminButton, Card, Chips, EmptyState, Notice, PageTitle, Reveal, Stat, Stats, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { rupees } from "@/lib/admin/money";
import { listRequests } from "@/lib/admin/oversight";
import { attendanceBetween, dayAttendance, listEmployees, type Day } from "@/lib/admin/people";
import { bizName } from "@/lib/admin/permissions";
import { addDays, formatDay, formatRange, isIsoDate, today } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Attendance" };

export default async function AttendancePage({ searchParams }: PageProps<"/admin/attendance">) {
  const { user, biz, t, lang, can } = await requirePage("attendance");
  const sp = await searchParams;
  const now = today();
  const view = param(sp.view) === "week" ? "week" : param(sp.view) === "month" ? "month" : "day";
  const date = isIsoDate(sp.date) && sp.date <= now ? sp.date : now;
  const admin = can("admin");
  const staff = (await listEmployees(biz)).filter((e) => e.active);
  const href = (v: string, d: string) => `/admin/attendance?${new URLSearchParams({ ...(v !== "day" && { view: v }), ...(d !== now && { date: d }) })}`;
  const monday = addDays(date, -((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7));
  const month = date.slice(0, 7);
  const [from, to] = view === "day" ? [date, date] : view === "week" ? [monday, addDays(monday, 6)] : [`${month}-01`, addDays(`${addDays(`${month}-01`, 32).slice(0, 7)}-01`, -1)];
  const next = addDays(to, 1);
  const title = view === "day" ? (date === now ? t("Today") : formatIn(lang, date, { weekday: "long", day: "numeric", month: "long" })) : view === "week" ? formatRange(from, to) : formatIn(lang, from, { month: "long", year: "numeric" });

  const bar = (
    <>
      <Chips label={t("View")} items={[{ href: href("day", date), label: t("Day"), active: view === "day" }, { href: href("week", date), label: t("Week"), active: view === "week" }, { href: href("month", date), label: t("Month"), active: view === "month" }]} />
      <div className="mb-4 flex items-center gap-2">
        <Link href={href(view, addDays(from, -1))} aria-label={t("Previous")} className={adminButton({ variant: "secondary", className: "w-12 px-0" })}><ChevronLeft className="size-5" /></Link>
        <p className="min-w-0 flex-1 text-center text-lg font-semibold">{title}</p>
        {next <= now ? <Link href={href(view, next)} aria-label={t("Next")} className={adminButton({ variant: "secondary", className: "w-12 px-0" })}><ChevronRight className="size-5" /></Link> : <span className="w-12" />}
      </div>
    </>
  );
  if (!staff.length) return <><PageTitle title={t("Attendance")} /><EmptyState title={t("No employees yet")} actions={admin && <Link href="/admin/employees/new" className={adminButton()}>{t("Add employee")}</Link>} /></>;

  if (view !== "day") {
    const days = await attendanceBetween(biz, from, to);
    const by = new Map<number, Day[]>();
    for (const d of days) by.set(d.employeeId, [...(by.get(d.employeeId) ?? []), d]);
    const dates = Array.from({ length: view === "week" ? 7 : Number(to.slice(8)) }, (_, i) => addDays(from, i));
    const tone = { present: "bg-ok-soft text-ok", half: "bg-warn-soft text-gold-ink", absent: "bg-danger-soft text-danger" };
    const word = { present: t("Present"), half: t("Half day"), absent: t("Absent") };
    return (
      <>
        <PageTitle title={t("Attendance")} />
        {bar}
        <div className="space-y-3">
          {staff.map((e) => {
            const mine = by.get(e.id) ?? [];
            const at = new Map(mine.map((d) => [d.date, d]));
            const count = (s: Day["status"]) => mine.filter((d) => d.status === s).length;
            return (
              <Card key={e.id}>
                <p className="flex items-center gap-3"><PersonPhoto id={e.id} version={e.photo} size={40} /><b className="min-w-0 flex-1">{admin ? <Link href={`/admin/employees/${e.id}?month=${month}`} className="underline-offset-4 hover:underline">{e.name}</Link> : e.name}</b></p>
                <ul className="mt-3 grid grid-cols-7 gap-1 sm:max-w-md">
                  {view === "month" && Array.from({ length: (new Date(`${from}T00:00:00Z`).getUTCDay() + 6) % 7 }, (_, i) => <li key={`x${i}`} />)}
                  {dates.map((d) => {
                    const day = at.get(d);
                    return (
                      <li key={d}>
                        <Link href={href("day", d > now ? now : d)} aria-label={`${formatDay(d)}: ${day ? word[day.status] : t("Not marked")}`} className={cn("flex min-h-10 flex-col items-center justify-center rounded-lg text-[0.875rem] leading-tight font-semibold", day ? tone[day.status] : "bg-tint text-fg-2")}>
                          {view === "week" && <span className="text-[0.75rem] font-normal">{formatIn(lang, d, { weekday: "short" })}</span>}
                          {Number(d.slice(8))}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-[0.9375rem] text-fg-2">
                  {[`${t("Present")} ${count("present")}`, `${t("Half day")} ${count("half")}`, `${t("Absent")} ${count("absent")}`, hours(t, mine.reduce((n, d) => n + (d.minutes ?? 0), 0))].join(" · ")}
                </p>
                {admin && <p className="text-[0.9375rem]">{t("Wages")} {rupees(mine.reduce((n, d) => n + d.wage, 0))} · {t("Already paid")} {rupees(mine.reduce((n, d) => n + d.paid, 0))} · <b>{t("Left to pay")} {rupees(mine.reduce((n, d) => n + d.pending, 0))}</b></p>}
              </Card>
            );
          })}
        </div>
      </>
    );
  }

  const [marked, asked] = await Promise.all([dayAttendance(date), listRequests(user, biz, "pending")]);
  // Staff never receive wage amounts, not even inside the page's data.
  if (!admin) marked.forEach((d, id) => marked.set(id, { ...d, wage: 0, paid: 0, pending: 0 }));
  const here = staff.map((e) => marked.get(e.id)).filter((d) => d && d.business === biz) as Day[];
  const canMark = date === now || admin;
  return (
    <>
      <PageTitle title={t("Attendance")} />
      {bar}
      <div className="mb-4">
        <Stats>
          <Stat label={t("Present")} value={here.filter((d) => d.status !== "absent").length} tone="good" />
          <Stat label={t("Absent")} value={here.filter((d) => d.status === "absent").length} />
          <Stat label={t("Not checked out")} value={here.filter((d) => d.checkIn && !d.checkOut).length} tone="warn" />
          <Stat label={t("Not marked")} value={staff.length - staff.filter((e) => marked.has(e.id)).length} />
        </Stats>
      </div>
      {!canMark && <Notice>{t("Only an admin can change earlier days.")}</Notice>}
      <div className="grid gap-3 md:grid-cols-2">
        {staff.map((e) => {
          const day = marked.get(e.id);
          const elsewhere = day && day.business !== biz;
          return (
            <Card key={e.id}>
              <div className="flex items-center gap-3">
                <PersonPhoto id={e.id} version={e.photo} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">{admin ? <Link href={`/admin/employees/${e.id}`}>{e.name}</Link> : e.name}</p>
                  {e.nameMl && <p className="text-[0.875rem] text-fg-2">{e.nameMl}</p>}
                </div>
                {day && !elsewhere && <Status of={`day.${day.status}`} t={t} />}
              </div>
              {elsewhere ? (
                <p className="mt-3 text-[0.9375rem] text-fg-2">{t("Working at {business} this day.", { business: t(bizName[day.business]) })}</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {day?.checkIn && (
                    <dl className="grid grid-cols-3 gap-2 rounded-xl bg-tint px-3 py-2 text-center">
                      <div><dt className="text-[0.8125rem] text-fg-2">{t("In")}</dt><dd className="font-semibold tabular-nums">{clockText(day.checkIn)}</dd></div>
                      <div><dt className="text-[0.8125rem] text-fg-2">{t("Out")}</dt><dd className="font-semibold tabular-nums">{clockText(day.checkOut) || "–"}</dd></div>
                      <div><dt className="text-[0.8125rem] text-fg-2">{t("Worked")}</dt><dd className="font-semibold tabular-nums">{day.minutes == null ? "–" : hours(t, day.minutes)}</dd></div>
                    </dl>
                  )}
                  {day && <PendingNotice requests={asked.filter((r) => r.type === "attendance" && r.recordId === day.id)} t={t} admin={admin} />}
                  {canMark && (!day || (day.status !== "absent" && !day.checkOut)) && <MarkDay key={`${date}${day?.checkIn}`} employeeId={e.id} date={date} now={date === now} checkedIn={Boolean(day?.checkIn)} started={Boolean(day)} />}
                  {day && <Reveal label={t("Edit")} icon={Pencil}><EditDay key={JSON.stringify(day)} day={day} asks={!admin} /></Reveal>}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
