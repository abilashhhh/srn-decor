import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, CalendarPlus, Clock, Contact, IndianRupee, PackagePlus, ReceiptText, Truck, Wallet } from "lucide-react";
import { ActionForm, Submit } from "@/components/admin/forms";
import { adminButton, Badge, Card, EmptyState, Nothing, Notice, PageTitle, RowLink, Stat, Stats, Status, Tile } from "@/components/admin/ui";
import { formatIn } from "@/components/admin/calendar";
import { requirePage } from "@/lib/admin/auth";
import { bookingOverview } from "@/lib/admin/bookings";
import { listEnquiries } from "@/lib/admin/enquiries";
import { listItemsWithStock, totals } from "@/lib/admin/inventory";
import { rupees } from "@/lib/admin/money";
import { holdings, listOrders } from "@/lib/admin/orders";
import { badges } from "@/lib/admin/oversight";
import { attendanceBetween, listEmployees, wagePayments } from "@/lib/admin/people";
import { bizName } from "@/lib/admin/permissions";
import { cashbook } from "@/lib/admin/reports";
import { hasSampleData } from "@/lib/admin/sample-data";
import { formatDay, formatRange, formatTimestamp, today } from "@/lib/dates";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { user, biz, t, lang, can } = await requirePage();
  const date = today();
  const admin = can("admin");
  const decor = biz === "decor";
  const [stockOn, bookingsOn, attendanceOn] = [can("inventory.view"), can("bookings.view"), can("attendance")];
  const moneyOn = can("cash") || can("reports") || can("payments");
  const month = `${date.slice(0, 7)}-01`;
  const [items, bookings, orders, held, counts, enquiries, money, staff, days, wages, sample] = await Promise.all([
    stockOn ? listItemsWithStock(biz) : [], bookingsOn && decor ? bookingOverview(14) : { out: [], upcoming: [] }, bookingsOn && !decor ? listOrders("active") : [], bookingsOn && !decor ? holdings() : [],
    badges(user), can("enquiries") ? listEnquiries(biz, "new") : [], moneyOn ? cashbook(biz, date, date) : null, attendanceOn ? listEmployees(biz) : [], attendanceOn ? attendanceBetween(biz, date, date) : [],
    admin ? wagePayments(biz, month, date) : [], admin && decor ? hasSampleData() : false,
  ]);
  const stock = totals(items);
  const n = (v: number) => v.toLocaleString("en-IN");
  const late = decor ? bookings.out.filter((b) => b.end < date) : orders.filter((o) => o.status === "out" && o.due < date);
  const collected = money?.entries.filter((e) => e.kind === "payment").reduce((sum, e) => sum + e.amount, 0) ?? 0;
  const active = staff.filter((e) => e.active);
  const inNow = days.filter((d) => d.checkIn && !d.checkOut).length;
  const waiting = counts[biz]?.approvals ?? 0;
  const byCustomer = new Map<number, { name: string; pieces: number; items: string[]; overdue: boolean }>();
  for (const h of held) {
    const c = byCustomer.get(h.customerId) ?? { name: h.customer, pieces: 0, items: [], overdue: false };
    byCustomer.set(h.customerId, { ...c, pieces: c.pieces + h.held, items: [...c.items, `${h.item} × ${h.held}`], overdue: c.overdue || h.due < date });
  }
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const link = (href: string) => <Link href={href} className="text-[0.9375rem] font-semibold text-brand">{t("See all")}</Link>;

  return (
    <>
      <PageTitle title={t(bizName[biz])} description={`${formatIn(lang, date, { weekday: "long", day: "numeric", month: "long" })} · ${user.name}`} />

      {sample && (
        <Notice tone="warn">
          <p className="mb-2">{t("These are sample records for trying things out.")}</p>
          <ActionForm op="sample.remove"><Submit variant="secondary" size="sm">{t("Remove sample data")}</Submit></ActionForm>
        </Notice>
      )}
      {stock.overbooked.length > 0 && (
        <Notice tone="error"><b>{decor ? t("Not enough stock today") : t("More is out than you own")}:</b> {stock.overbooked.map((i) => `${i.name} (${i.available})`).join(", ")}</Notice>
      )}

      <div className="mb-5 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
        {can("bookings.create") && <Tile href={decor ? "/admin/bookings/new" : "/admin/orders/new"} icon={decor ? CalendarPlus : Truck} label={decor ? t("New booking") : t("New order")} />}
        {can("billing.create") && <Tile href="/admin/bills/new" icon={ReceiptText} label={t("New bill")} />}
        {can("payments") && can("customers.view") && <Tile href={can("customers.money") ? "/admin/customers?show=dues" : "/admin/customers"} icon={IndianRupee} label={t("Receive payment")} />}
        {attendanceOn && <Tile href="/admin/attendance" icon={Clock} label={t("Attendance")} />}
        {can("cash") && <Tile href="/admin/cashbook" icon={Wallet} label={t("Add expense")} />}
        {decor && stockOn && <Tile href="/admin/availability" icon={CalendarCheck} label={t("Check dates")} />}
        {!admin && !can("billing.create") && can("customers.view") && <Tile href="/admin/customers" icon={Contact} label={t("Customers")} />}
        {!decor && can("inventory.change") && <Tile href="/admin/inventory/new" icon={PackagePlus} label={t("Add item")} />}
      </div>

      {stockOn && items.length === 0 && admin && (
        <div className="mb-5">
          <EmptyState
            title={t("Start by adding your stock")}
            actions={
              <>
                <Link href="/admin/inventory/import" className={adminButton()}>{t("Import a list")}</Link>
                <Link href="/admin/inventory/new" className={adminButton({ variant: "secondary" })}>{t("Add item")}</Link>
                {decor && !sample && <ActionForm op="sample.add"><Submit variant="secondary">{t("Try with sample data")}</Submit></ActionForm>}
              </>
            }
          >
            {t("Add items one by one, or bring your whole list from Excel.")}
          </EmptyState>
        </div>
      )}

      <Stats>
        {stockOn && <Stat label={t("Total stock")} value={n(stock.units)} hint={t("{n} items", { n: stock.items })} href="/admin/inventory" />}
        {stockOn && <Stat label={decor ? t("Available today") : t("Available")} value={n(stock.available)} tone="good" href="/admin/inventory?status=free" />}
        {stockOn && <Stat label={decor ? t("Out at events") : t("With customers")} value={n(stock.out)} tone={stock.out ? "warn" : "default"} href="/admin/inventory?status=out" />}
        {bookingsOn && <Stat label={t("Overdue")} value={late.length} tone={late.length ? "bad" : "default"} href={decor ? "/admin/bookings" : "/admin/orders?show=overdue"} />}
        {bookingsOn && decor && <Stat label={t("Booked, next 14 days")} value={bookings.upcoming.length} href="/admin/bookings" />}
        {bookingsOn && !decor && <Stat label={t("Pending orders")} value={pendingOrders.length} href="/admin/orders?show=pending" />}
        {stockOn && !decor && <Stat label={t("Damaged")} value={n(stock.damaged)} tone={stock.damaged ? "bad" : "default"} href="/admin/inventory?status=damaged" />}
        {stockOn && <Stat label={t("In repair")} value={n(stock.repair)} href="/admin/inventory?status=repair" />}
        {stockOn && <Stat label={t("Low stock")} value={stock.low.length} tone={stock.low.length ? "bad" : "default"} href="/admin/inventory?status=low" />}
        {can("enquiries") && <Stat label={t("New enquiries")} value={enquiries.length} tone={enquiries.length ? "warn" : "default"} href="/admin/enquiries?status=new" />}
        <Stat label={admin ? t("Waiting for approval") : t("My requests")} value={waiting} tone={waiting ? "warn" : "default"} href="/admin/approvals" />
        {money && <Stat label={t("Collected today")} value={rupees(collected)} tone="good" href={can("cash") ? "/admin/cashbook" : undefined} />}
      </Stats>

      {attendanceOn && active.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2.5 font-semibold">{t("Employees today")}</h2>
          <Stats>
            <Stat label={t("Present")} value={days.filter((d) => d.status !== "absent").length} tone="good" href="/admin/attendance" />
            <Stat label={t("Absent")} value={days.filter((d) => d.status === "absent").length} href="/admin/attendance" />
            <Stat label={t("Checked in")} value={days.filter((d) => d.checkIn).length} href="/admin/attendance" />
            <Stat label={t("Not checked out")} value={inNow} tone={inNow ? "warn" : "default"} href="/admin/attendance" />
            {admin && <Stat label={t("Wages paid today")} value={rupees(wages.filter((w) => w.payDate === date).reduce((s, w) => s + w.amount, 0))} href="/admin/employees" />}
            {admin && <Stat label={t("Wages this month")} value={rupees(wages.reduce((s, w) => s + w.amount, 0))} href="/admin/employees" />}
          </Stats>
        </section>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {bookingsOn && decor && (
          <>
            <Card title={t("Out now")} actions={link("/admin/bookings")} flush>
              {bookings.out.length ? <div className="divide-y divide-hair">{bookings.out.map((b) => <RowLink key={b.id} href={`/admin/bookings/${b.id}`} title={b.title} sub={[b.venue, t("{n} pieces", { n: b.pieces })].filter(Boolean).join(" · ")} badges={b.end < date ? <Badge tone="red">{t("Overdue since {date}", { date: formatDay(b.end) })}</Badge> : <Badge>{t("Due {date}", { date: formatDay(b.end) })}</Badge>} />)}</div> : <Nothing>{t("Everything is in the store.")}</Nothing>}
            </Card>
            <Card title={t("Coming up")} actions={link("/admin/bookings?show=calendar")} flush>
              {bookings.upcoming.length ? <div className="divide-y divide-hair">{bookings.upcoming.slice(0, 8).map((b) => <RowLink key={b.id} href={`/admin/bookings/${b.id}`} title={b.title} sub={[formatRange(b.start, b.end), b.venue].filter(Boolean).join(" · ")} />)}</div> : <Nothing>{t("Nothing booked in the next 14 days.")}</Nothing>}
            </Card>
          </>
        )}
        {bookingsOn && !decor && (
          <>
            <Card title={t("Who has what")} actions={link("/admin/orders?show=held")} flush>
              {byCustomer.size ? <div className="divide-y divide-hair">{[...byCustomer].slice(0, 10).map(([id, c]) => <RowLink key={id} href={can("customers.view") ? `/admin/customers/${id}` : "/admin/orders?show=held"} title={c.name} sub={c.items.join(", ")} badges={c.overdue ? <Badge tone="red">{t("Overdue")}</Badge> : undefined} right={<b className="tabular-nums">{c.pieces}</b>} />)}</div> : <Nothing>{t("Everything is in the store.")}</Nothing>}
            </Card>
            <Card title={t("Pending orders")} actions={link("/admin/orders?show=pending")} flush>
              {pendingOrders.length ? <div className="divide-y divide-hair">{pendingOrders.slice(0, 8).map((o) => <RowLink key={o.id} href={`/admin/orders/${o.id}`} title={o.customer} sub={[o.site, formatRange(o.start, o.due)].filter(Boolean).join(" · ")} badges={<Status of="order.pending" t={t} />} right={<b className="tabular-nums">{o.ordered}</b>} />)}</div> : <Nothing>{t("Nothing is waiting")}</Nothing>}
            </Card>
          </>
        )}
        {stock.low.length > 0 && (
          <Card title={t("Low stock")} actions={link("/admin/inventory?status=low")} flush>
            <div className="divide-y divide-hair">{stock.low.slice(0, 6).map((i) => <RowLink key={i.id} href={`/admin/inventory/${i.id}`} title={i.name} sub={t("Keep at least {n}", { n: i.minQty })} right={<b className="text-danger tabular-nums">{i.total - i.repair - i.damaged}</b>} />)}</div>
          </Card>
        )}
        {enquiries.length > 0 && (
          <Card title={t("New enquiries")} actions={link("/admin/enquiries")} flush>
            <div className="divide-y divide-hair">{enquiries.slice(0, 6).map((e) => <RowLink key={e.id} href={`/admin/enquiries#enquiry-${e.id}`} title={e.name} sub={[e.eventType, formatTimestamp(e.createdAt)].filter(Boolean).join(" · ")} />)}</div>
          </Card>
        )}
      </div>
    </>
  );
}
