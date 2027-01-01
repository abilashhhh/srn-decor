import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Booking } from "@/lib/admin/bookings";
import type { StoredEnquiry } from "@/lib/admin/enquiries";
import { addDays, today } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { adminButton, Nothing } from "@/components/admin/ui";
import type { Lang, T } from "@/lib/admin/i18n";

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const formatIn = (lang: Lang, iso: string, options: Intl.DateTimeFormatOptions) => utc(iso).toLocaleDateString(lang === "ml" ? "ml-IN" : "en-IN", { ...options, timeZone: "UTC" });

/** "2026-12" → every day shown on that month's page, Monday to Sunday. */
export function monthDays(month: string) {
  const first = `${month}-01`;
  const start = addDays(first, -((utc(first).getUTCDay() + 6) % 7));
  const next = addDays(first, 32).slice(0, 7);
  const days: string[] = [];
  for (let day = start; day < `${next}-01` || days.length % 7 !== 0; day = addDays(day, 1)) days.push(day);
  return { days, next, previous: addDays(first, -1).slice(0, 7) };
}

const tones: Record<Booking["status"], string> = {
  reserved: "bg-info-soft text-info",
  out: "bg-warn-soft text-gold-ink",
  returned: "bg-ok-soft text-ok",
  cancelled: "bg-tint text-fg-2",
};

type Entry = { key: string; href: string; label: string; className: string; enquiry?: boolean };

/** Bookings, and enquiries still waiting for an answer, by day. A month grid; on phones, a list of the busy days. */
export function BookingCalendar({ month, bookings, enquiries, t, lang, canCreate }: { month: string; bookings: Booking[]; enquiries: StoredEnquiry[]; t: T; lang: Lang; canCreate: boolean }) {
  const { days, next, previous } = monthDays(month);
  const now = today();
  const format = (iso: string, options: Intl.DateTimeFormatOptions) => formatIn(lang, iso, options);
  const byDay = new Map<string, Entry[]>(
    days.map((day) => [
      day,
      [
        ...bookings
          .filter((b) => b.start <= day && b.end >= day)
          .map((b) => ({ key: `b${b.id}`, href: `/admin/bookings/${b.id}`, label: b.title, className: tones[b.status] })),
        ...enquiries
          .filter((e) => e.eventDate === day)
          .map((e) => ({ key: `e${e.id}`, href: `/admin/enquiries#enquiry-${e.id}`, label: `${e.name}, ${e.eventType}`, className: "border border-dashed border-edge text-fg", enquiry: true })),
      ],
    ]),
  );
  const busy = days.filter((d) => d.startsWith(month) && byDay.get(d)!.length > 0);
  const href = (m: string) => `/admin/bookings?show=calendar&month=${m}`;

  const entry = (e: Entry, wrap = false) => (
    <Link key={e.key} href={e.href} title={e.label} className={cn("block rounded-md px-2 py-1 text-[0.8125rem] leading-snug font-medium hover:underline", !wrap && "truncate", wrap && "py-2", e.className)}>
      {e.enquiry && <span className="sr-only">{t("Enquiry")}: </span>}
      {e.label}
    </Link>
  );

  return (
    <section aria-label={t("Calendar")}>
      <div className="mb-4 flex items-center gap-2">
        <h2 className="mr-auto text-xl font-bold text-fg">{format(`${month}-01`, { month: "long", year: "numeric" })}</h2>
        <Link href={href(previous)} aria-label={t("Previous")} className={adminButton({ variant: "secondary", className: "w-11 px-0" })}>
          <ChevronLeft className="size-4" />
        </Link>
        <Link href={href(now.slice(0, 7))} className={adminButton({ variant: "secondary" })}>
          {t("Today")}
        </Link>
        <Link href={href(next)} aria-label={t("Next")} className={adminButton({ variant: "secondary", className: "w-11 px-0" })}>
          <ChevronRight className="size-4" />
        </Link>
      </div>

      <div className="hidden overflow-hidden rounded-2xl border border-hair bg-surface md:block">
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr>
              {days.slice(0, 7).map((d) => (
                <th key={d} scope="col" className="border-b border-hair px-2 py-2.5 text-left text-[0.8125rem] font-semibold text-fg-2">
                  {format(d, { weekday: "short" })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: days.length / 7 }, (_, week) => (
              <tr key={week} className="border-b border-hair last:border-0">
                {days.slice(week * 7, week * 7 + 7).map((day) => {
                  const entries = byDay.get(day)!;
                  return (
                    <td key={day} className={cn("h-32 border-r border-hair p-1.5 align-top last:border-0", !day.startsWith(month) && "bg-page")}>
                      <Link
                        href={canCreate ? `/admin/bookings/new?date=${day}` : "#"}
                        aria-label={`${t("New booking")}: ${format(day, { day: "numeric", month: "long" })}`}
                        aria-current={day === now ? "date" : undefined}
                        className={cn(
                          "mb-1 flex size-8 items-center justify-center rounded-full text-sm tabular-nums hover:bg-tint",
                          day === now ? "bg-brand font-semibold text-on-brand hover:bg-brand-hover" : day.startsWith(month) ? "text-fg" : "text-fg-2",
                        )}
                      >
                        {Number(day.slice(8))}
                      </Link>
                      <div className="space-y-1">
                        {entries.slice(0, 3).map((e) => entry(e))}
                        {entries.length > 3 && (
                          <details>
                            <summary className="cursor-pointer px-2 text-[0.8125rem] text-fg-2">+{entries.length - 3}</summary>
                            <div className="mt-1 space-y-1">{entries.slice(3).map((e) => entry(e))}</div>
                          </details>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden">
        {busy.length === 0 ? (
          <div className="rounded-2xl border border-hair bg-surface"><Nothing>{t("Nothing booked this month.")}</Nothing></div>
        ) : (
          <ul className="divide-y divide-hair rounded-2xl border border-hair bg-surface">
            {busy.map((day) => (
              <li key={day} className="grid grid-cols-[3.5rem_1fr] gap-3 px-4 py-3">
                <p className={day === now ? "text-gold-ink" : "text-fg"}>
                  <span className="block text-2xl leading-none font-semibold tabular-nums">{Number(day.slice(8))}</span>
                  <span className="text-[0.8125rem]">{format(day, { weekday: "short" })}</span>
                </p>
                <div className="min-w-0 space-y-1.5">{byDay.get(day)!.map((e) => entry(e, true))}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] text-fg-2">
        {(
          [
            [t("Reserved"), tones.reserved],
            [t("Out at event"), tones.out],
            [t("Returned"), tones.returned],
            [t("Enquiry, not booked yet"), "border border-dashed border-edge"],
          ] as const
        ).map(([name, tone]) => (
          <li key={name} className="flex items-center gap-2">
            <span aria-hidden className={cn("size-3.5 rounded", tone)} /> {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
