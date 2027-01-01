import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import { listOrderSql } from "@/lib/admin/inventory";
import { today } from "@/lib/dates";

/* Scaffolding orders, their trips, and who has what. */

const num = (v: unknown) => Number(v ?? 0);
const str = (v: unknown) => (v == null ? "" : String(v));

export type OrderStatus = "pending" | "out" | "returned" | "cancelled";
export type Order = {
  id: number; customerId: number; customer: string; customerMl: string; aliases: string; phone: string; site: string; start: string; due: string; status: OrderStatus; notes: string;
  createdBy: string; createdAt: string; deletedAt: string | null;
  ordered: number; sent: number; held: number; items: string;
};

const toOrder = (r: Row): Order => ({
  id: num(r.id), customerId: num(r.customer_id), customer: str(r.customer), customerMl: str(r.customer_ml), aliases: str(r.customer_aliases), phone: str(r.phone), site: str(r.site),
  start: str(r.start_date), due: str(r.due_date), status: str(r.status) as OrderStatus, notes: str(r.notes), createdBy: str(r.created_by), createdAt: str(r.created_at),
  deletedAt: r.deleted_at == null ? null : str(r.deleted_at), ordered: num(r.ordered), sent: num(r.sent), held: num(r.held), items: str(r.item_names),
});

const select = `SELECT o.*, c.name AS customer, c.name_ml AS customer_ml, c.aliases AS customer_aliases, c.phone,
  (SELECT SUM(qty) FROM order_items WHERE order_id = o.id) AS ordered,
  (SELECT SUM(sent) FROM order_items WHERE order_id = o.id) AS sent,
  (SELECT SUM(sent - returned - missing) FROM order_items WHERE order_id = o.id) AS held,
  (SELECT group_concat(i.name || ' ' || i.name_ml, ', ') FROM order_items oi JOIN items i ON i.id = oi.item_id WHERE oi.order_id = o.id) AS item_names
  FROM orders o JOIN customers c ON c.id = o.customer_id`;

export type OrderView = "active" | "overdue" | "pending" | "past" | "cancelled";

export async function listOrders(view: OrderView = "active") {
  const where = {
    active: "o.status IN ('pending', 'out')",
    overdue: "o.status = 'out' AND o.due_date < :today",
    pending: "o.status = 'pending'",
    past: "o.status = 'returned'",
    cancelled: "o.status = 'cancelled'",
  }[view];
  const order = view === "past" || view === "cancelled" ? "o.id DESC" : "o.status = 'out' DESC, o.due_date";
  const { rows } = await (await getDb()).execute({
    sql: `${select} WHERE o.deleted_at IS NULL AND ${where} ORDER BY ${order} LIMIT 1000`,
    args: view === "overdue" ? { today: today() } : {},
  });
  return rows.map(toOrder);
}

export async function ordersForCustomer(customerId: number) {
  const { rows } = await (await getDb()).execute({ sql: `${select} WHERE o.customer_id = ? AND o.deleted_at IS NULL ORDER BY o.id DESC LIMIT 100`, args: [customerId] });
  return rows.map(toOrder);
}

export type OrderLine = {
  itemId: number; name: string; nameMl: string; unit: string; qty: number; rate: number; sent: number; returned: number; damaged: number; missing: number;
  held: number; waiting: number; imageVersion: string | null;
};
export type Receipt = {
  id: number; number: number; kind: "dispatch" | "return"; orderId: number; date: string; vehicle: string; note: string; by: string;
  lines: { itemId: number; name: string; nameMl: string; unit: string; qty: number; damaged: number; missing: number }[];
};

const receiptSelect = `SELECT r.*, ri.item_id, ri.qty, ri.damaged, ri.missing, i.name, i.name_ml, i.unit FROM receipts r
  JOIN receipt_items ri ON ri.receipt_id = r.id JOIN items i ON i.id = ri.item_id`;

function toReceipts(rows: Row[]) {
  const found = new Map<number, Receipt>();
  for (const r of rows) {
    const id = num(r.id);
    const receipt = found.get(id) ?? {
      id, number: num(r.number), kind: str(r.kind) as Receipt["kind"], orderId: num(r.order_id), date: str(r.date), vehicle: str(r.vehicle), note: str(r.note), by: str(r.created_by), lines: [],
    };
    receipt.lines.push({ itemId: num(r.item_id), name: str(r.name), nameMl: str(r.name_ml), unit: str(r.unit), qty: num(r.qty), damaged: num(r.damaged), missing: num(r.missing) });
    found.set(id, receipt);
  }
  return [...found.values()];
}

export async function getOrder(id: number) {
  const db = await getDb();
  const [order, lines, receipts] = await db.batch(
    [
      { sql: `${select} WHERE o.id = ? AND o.business = 'scaff'`, args: [id] },
      {
        sql: `SELECT oi.*, i.name, i.name_ml, i.unit, (SELECT im.updated_at FROM item_images im WHERE im.item_id = i.id) AS image_version
              FROM order_items oi JOIN items i ON i.id = oi.item_id WHERE oi.order_id = ? ORDER BY ${listOrderSql}`,
        args: [id],
      },
      { sql: `${receiptSelect} WHERE r.order_id = ? ORDER BY r.id DESC, ${listOrderSql}`, args: [id] },
    ],
    "read",
  );
  if (!order.rows[0]) return null;
  return {
    order: toOrder(order.rows[0]),
    lines: lines.rows.map((r): OrderLine => {
      const [qty, sent, returned, missing] = [num(r.qty), num(r.sent), num(r.returned), num(r.missing)];
      return {
        itemId: num(r.item_id), name: str(r.name), nameMl: str(r.name_ml), unit: str(r.unit), qty, rate: num(r.rate), sent, returned, damaged: num(r.damaged), missing,
        held: sent - returned - missing, waiting: qty - sent, imageVersion: r.image_version == null ? null : str(r.image_version),
      };
    }),
    receipts: toReceipts(receipts.rows),
  };
}

export async function getReceipt(id: number) {
  const { rows } = await (await getDb()).execute({ sql: `${receiptSelect} WHERE r.id = ? AND r.business = 'scaff' ORDER BY ${listOrderSql}`, args: [id] });
  return toReceipts(rows)[0] ?? null;
}

export type Holding = { orderId: number; itemId: number; item: string; unit: string; customerId: number; customer: string; phone: string; site: string; held: number; due: string; since: string };

/** What every customer has right now, optionally for one item or one customer. */
export async function holdings({ itemId = 0, customerId = 0 } = {}): Promise<Holding[]> {
  const { rows } = await (await getDb()).execute({
    sql: `SELECT o.id, o.site, o.due_date, c.id AS customer_id, c.name AS customer, c.phone, i.id AS item_id, i.name AS item, i.unit, oi.sent - oi.returned - oi.missing AS held,
            (SELECT MIN(r.date) FROM receipts r JOIN receipt_items ri ON ri.receipt_id = r.id WHERE r.order_id = o.id AND r.kind = 'dispatch' AND ri.item_id = i.id) AS since
          FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN customers c ON c.id = o.customer_id JOIN items i ON i.id = oi.item_id
          WHERE oi.sent - oi.returned - oi.missing > 0 AND (:item = 0 OR i.id = :item) AND (:customer = 0 OR c.id = :customer)
          ORDER BY o.due_date, c.name, o.id, ${listOrderSql}`,
    args: { item: itemId, customer: customerId },
  });
  return rows.map((r) => ({
    orderId: num(r.id), itemId: num(r.item_id), item: str(r.item), unit: str(r.unit), customerId: num(r.customer_id), customer: str(r.customer), phone: str(r.phone), site: str(r.site),
    held: num(r.held), due: str(r.due_date), since: str(r.since),
  }));
}

/**
 * Rent so far: for each item, pieces × days from the trips, at least one day
 * each, counting what is still out up to today.
 */
export function rentLines(lines: OrderLine[], receipts: Receipt[]) {
  const now = today();
  const days = (from: string, to: string) => Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / 864e5));
  return lines
    .filter((l) => l.sent > 0)
    .map((l) => {
      const trips = [...receipts]
        .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id)
        .flatMap((r) => r.lines.filter((x) => x.itemId === l.itemId).map((x) => ({ date: r.date, kind: r.kind, qty: x.qty + x.missing })));
      const outNow: { date: string; qty: number }[] = [];
      let pieceDays = 0;
      for (const trip of trips) {
        if (trip.kind === "dispatch") outNow.push({ date: trip.date, qty: trip.qty });
        else {
          // What went first is taken to come back first.
          let left = trip.qty;
          while (left > 0 && outNow.length) {
            const n = Math.min(left, outNow[0].qty);
            pieceDays += n * days(outNow[0].date, trip.date);
            left -= n;
            if ((outNow[0].qty -= n) === 0) outNow.shift();
          }
        }
      }
      for (const batch of outNow) pieceDays += batch.qty * days(batch.date, now);
      return { itemId: l.itemId, name: l.name, unit: l.unit, pieces: l.sent, pieceDays, rate: l.rate };
    });
}
