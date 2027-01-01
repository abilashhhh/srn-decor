import type { Metadata } from "next";
import { BillForm, type BillDefaults } from "@/components/admin/lines";
import { Card, Notice, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { getBooking } from "@/lib/admin/bookings";
import { customerChoices, getCustomer } from "@/lib/admin/customers";
import { itemChoices, listItemsWithStock } from "@/lib/admin/inventory";
import { toInput } from "@/lib/admin/money";
import { getOrder, rentLines } from "@/lib/admin/orders";
import { getSettings } from "@/lib/admin/settings";
import { today } from "@/lib/dates";

export const metadata: Metadata = { title: "New bill" };

export default async function NewBillPage({ searchParams }: PageProps<"/admin/bills/new">) {
  const { biz, t, can } = await requirePage("billing.create");
  const sp = await searchParams;
  const [bookingId, orderId, customerId] = [Number(sp.booking) || 0, Number(sp.order) || 0, Number(sp.customer) || 0];
  const [items, customers, settings, booking, order, customer] = await Promise.all([
    listItemsWithStock(biz), customerChoices(biz), getSettings(biz),
    bookingId && biz === "decor" ? getBooking(bookingId) : null, orderId && biz === "scaff" ? getOrder(orderId) : null, customerId ? getCustomer(biz, customerId) : null,
  ]);
  const bill: BillDefaults = { date: today(), lines: [], taxRate: settings.taxRate };
  if (customer) bill.customer = { id: customer.id, name: customer.name, phone: customer.phone };
  if (booking && !booking.booking.deletedAt) {
    const b = booking.booking;
    Object.assign(bill, { bookingId, customer: { id: b.customerId, name: b.clientName, phone: b.clientPhone }, lines: booking.lines.map((l) => ({ itemId: l.itemId, description: l.name, qty: String(l.qty), unit: l.unit, rate: "" })) });
  }
  if (order && !order.order.deletedAt) {
    const o = order.order;
    const sent = rentLines(order.lines, order.receipts);
    Object.assign(bill, {
      orderId, customer: { id: o.customerId, name: o.customer, phone: o.phone },
      // Priced by the day: 20 pieces for 5 days is 100 × the daily rent.
      lines: sent.map((l) => ({ itemId: l.itemId, description: t("{name}, {n} pieces, rent", { name: l.name, n: l.pieces }), qty: String(l.pieceDays), unit: t("piece-days"), rate: toInput(l.rate) })),
    });
  }
  return (
    <div className="max-w-3xl">
      <PageTitle back={{ href: "/admin/bills", label: t("Bills") }} title={t("New bill")} />
      {order && <Notice>{t("Rent is counted from the trips so far: pieces × days × daily rent. Change anything you like.")}</Notice>}
      <Card><BillForm items={itemChoices(items)} customers={customers} bill={bill} canTakeMoney={can("payments")} /></Card>
    </div>
  );
}
