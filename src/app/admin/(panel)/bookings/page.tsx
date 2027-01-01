import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { BookingCalendar, monthDays } from "@/components/admin/calendar";
import { param } from "@/components/admin/parts";
import { SearchList } from "@/components/admin/search";
import { adminButton, Badge, Chips, EmptyState, PageTitle, RowLink, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { listBookings, listBookingsBetween, type BookingView } from "@/lib/admin/bookings";
import { listOpenEnquiriesBetween } from "@/lib/admin/enquiries";
import type { K } from "@/lib/admin/i18n";
import { formatDay, formatRange, today } from "@/lib/dates";

export const metadata: Metadata = { title: "Bookings" };

const views: { value: BookingView | "calendar"; label: K }[] = [
  { value: "active", label: "Current and upcoming" }, { value: "calendar", label: "Calendar" }, { value: "past", label: "Finished" }, { value: "cancelled", label: "Cancelled" },
];

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  const { t, lang, can } = await requirePage("bookings.view", "decor");
  const sp = await searchParams;
  const view = views.find((v) => v.value === param(sp.show))?.value ?? "active";
  const date = today();
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(param(sp.month)) ? param(sp.month) : date.slice(0, 7);
  const { days } = monthDays(month);
  const [bookings, enquiries] = await Promise.all([
    view === "calendar" ? listBookingsBetween(days[0], days[days.length - 1]) : listBookings(view),
    view === "calendar" && can("enquiries") ? listOpenEnquiriesBetween(days[0], days[days.length - 1]) : [],
  ]);
  const create = can("bookings.create") && <Link href="/admin/bookings/new" className={adminButton()}><Plus className="size-5" /> {t("New booking")}</Link>;
  const chips = <Chips label={t("Bookings")} items={views.map((v) => ({ href: v.value === "active" ? "/admin/bookings" : `/admin/bookings?show=${v.value}`, label: t(v.label), active: v.value === view }))} />;

  return (
    <>
      <PageTitle title={t("Bookings")} actions={create} />
      {view === "calendar" ? (
        <>{chips}<BookingCalendar month={month} bookings={bookings} enquiries={enquiries} t={t} lang={lang} canCreate={can("bookings.create")} /></>
      ) : !bookings.length ? (
        <>{chips}<EmptyState title={t("No bookings here")} /></>
      ) : (
        <SearchList
          key={view}
          placeholder={t("Search name, place or phone")}
          rows={bookings.map((b) => ({
            key: b.id,
            search: [b.title, b.clientName, b.clientPhone, b.venue],
            node: (
              <RowLink
                href={`/admin/bookings/${b.id}`}
                title={b.title}
                sub={[formatRange(b.start, b.end), b.venue].filter(Boolean).join(" · ")}
                badges={<><Status of={b.status} t={t} />{b.status === "out" && b.end < date && <Badge tone="red">{t("Overdue since {date}", { date: formatDay(b.end) })}</Badge>}</>}
                right={<><b className="block tabular-nums">{b.pieces}</b><span className="text-[0.8125rem] text-fg-2">{t("pieces")}</span></>}
              />
            ),
          }))}
        >
          {chips}
        </SearchList>
      )}
    </>
  );
}
