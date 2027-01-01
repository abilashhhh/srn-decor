import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import { translate, type Lang } from "@/lib/admin/i18n";
import type { Biz } from "@/lib/admin/permissions";

const num = (v: unknown) => Number(v ?? 0);
const str = (v: unknown) => (v == null ? "" : String(v));
const orNull = (v: unknown) => (v == null ? null : str(v));

export type PayState = "paid" | "partial" | "unpaid" | "cancelled" | "deleted";
export type Invoice = {
  id: number; number: number; date: string; customerId: number; customer: string; customerMl: string; aliases: string; phone: string; address: string;
  bookingId: number | null; orderId: number | null; subtotal: number; discount: number; extra: number; extraLabel: string; taxRate: number; tax: number; total: number; paid: number;
  notes: string; sharedAt: string | null; sharedBy: string | null; createdBy: string; createdAt: string; deletedAt: string | null; deletedBy: string | null; deleteReason: string | null; state: PayState;
};

function toInvoice(r: Row): Invoice {
  const [total, paid] = [num(r.total), num(r.paid)];
  return {
    id: num(r.id), number: num(r.number), date: str(r.date), customerId: num(r.customer_id), customer: str(r.customer), customerMl: str(r.customer_ml), aliases: str(r.customer_aliases), phone: str(r.phone), address: str(r.address),
    bookingId: r.booking_id == null ? null : num(r.booking_id), orderId: r.order_id == null ? null : num(r.order_id), subtotal: num(r.subtotal), discount: num(r.discount), extra: num(r.extra),
    extraLabel: str(r.extra_label), taxRate: num(r.tax_rate), tax: num(r.tax), total, paid, notes: str(r.notes), sharedAt: orNull(r.shared_at), sharedBy: orNull(r.shared_by),
    createdBy: str(r.created_by), createdAt: str(r.created_at), deletedAt: orNull(r.deleted_at), deletedBy: orNull(r.deleted_by), deleteReason: orNull(r.delete_reason),
    state: r.deleted_at ? "deleted" : r.status === "cancelled" ? "cancelled" : paid >= total ? "paid" : paid > 0 ? "partial" : "unpaid",
  };
}

const select = `SELECT v.*, c.name AS customer, c.name_ml AS customer_ml, c.aliases AS customer_aliases, c.phone, c.address FROM invoices v JOIN customers c ON c.id = v.customer_id`;

export type BillView = "all" | "due" | "paid" | "cancelled" | "deleted";

/** Main Admins also see deleted bills, clearly marked; staff never do. */
export async function listInvoices(biz: Biz, view: BillView, withDeleted: boolean) {
  const where = {
    all: withDeleted ? "1 = 1" : "v.deleted_at IS NULL",
    due: "v.deleted_at IS NULL AND v.status = 'active' AND v.paid < v.total",
    paid: "v.deleted_at IS NULL AND v.status = 'active' AND v.paid >= v.total",
    cancelled: "v.deleted_at IS NULL AND v.status = 'cancelled'",
    deleted: withDeleted ? "v.deleted_at IS NOT NULL" : "0 = 1",
  }[view];
  const { rows } = await (await getDb()).execute({ sql: `${select} WHERE v.business = ? AND ${where} ORDER BY v.number DESC LIMIT 1000`, args: [biz] });
  return rows.map(toInvoice);
}

export type InvoiceLine = { itemId: number | null; description: string; qty: number; unit: string; rate: number; amount: number; itemName?: string; itemMl?: string };

const rentLine = "{name}, {n} pieces, rent" as const;
const langs = ["en", "ml"] as const;

/**
 * A bill line in the language asked for. Lines made from stock are saved as
 * plain text, so the item's own name and the rent wording are swapped for the
 * other language's. Anything typed by hand stays as it was typed.
 */
export function lineIn(lang: Lang, l: InvoiceLine): InvoiceLine {
  const names = [l.itemName, l.itemMl].filter((n): n is string => Boolean(n));
  const name = (lang === "ml" && l.itemMl) || l.itemName || "";
  const unit = langs.some((x) => translate(x, "piece-days") === l.unit) ? translate(lang, "piece-days") : lang === "ml" && l.unit === "pcs" ? "എണ്ണം" : l.unit;
  if (names.includes(l.description)) return { ...l, description: name, unit };
  for (const from of langs) {
    for (const old of names) {
      const [before, after] = translate(from, rentLine, { name: old, n: "#" }).split(/#(?!.*#)/);
      const n = l.description.slice(before.length, l.description.length - after.length);
      if (l.description.startsWith(before) && l.description.endsWith(after) && /^\d+$/.test(n)) return { ...l, description: translate(lang, rentLine, { name, n }), unit };
    }
  }
  return { ...l, unit };
}

export async function getInvoice(biz: Biz, id: number) {
  const db = await getDb();
  const [invoice, lines, payments] = await db.batch(
    [
      { sql: `${select} WHERE v.id = ? AND v.business = ?`, args: [id, biz] },
      { sql: "SELECT l.*, i.name AS item_name, i.name_ml AS item_ml FROM invoice_items l LEFT JOIN items i ON i.id = l.item_id WHERE l.invoice_id = ? ORDER BY l.id", args: [id] },
      { sql: "SELECT * FROM payments WHERE invoice_id = ? AND deleted_at IS NULL ORDER BY date, id", args: [id] },
    ],
    "read",
  );
  if (!invoice.rows[0]) return null;
  return {
    invoice: toInvoice(invoice.rows[0]),
    lines: lines.rows.map((r): InvoiceLine => ({ itemId: r.item_id == null ? null : num(r.item_id), description: str(r.description), qty: num(r.qty), unit: str(r.unit), rate: num(r.rate), amount: num(r.amount), itemName: str(r.item_name), itemMl: str(r.item_ml) })),
    payments: payments.rows.map((r) => ({ id: num(r.id), date: str(r.date), amount: num(r.amount), method: str(r.method), note: str(r.note), by: str(r.created_by) })),
  };
}

/** Bills already made for a booking, order or customer. */
export async function invoicesFor(column: "booking_id" | "order_id", id: number) {
  const { rows } = await (await getDb()).execute({ sql: `${select} WHERE v.${column} = ? AND v.deleted_at IS NULL ORDER BY v.number DESC`, args: [id] });
  return rows.map(toInvoice);
}
