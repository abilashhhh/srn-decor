import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import type { Biz } from "@/lib/admin/permissions";

const num = (v: unknown) => Number(v ?? 0);
const str = (v: unknown) => (v == null ? "" : String(v));

export type Customer = {
  id: number; name: string; nameMl: string; aliases: string; phone: string; address: string; notes: string; deletedAt: string | null;
  /** All active bills, and all money received. balance > 0 means they owe. */
  billed: number; received: number; balance: number;
  /** Date of the oldest bill not fully paid. */
  oldestDue: string;
  lastPaid: string;
};

const toCustomer = (r: Row): Customer => ({
  id: num(r.id), name: str(r.name), nameMl: str(r.name_ml), aliases: str(r.aliases), phone: str(r.phone), address: str(r.address), notes: str(r.notes),
  deletedAt: r.deleted_at == null ? null : str(r.deleted_at), billed: num(r.billed), received: num(r.received), balance: num(r.billed) - num(r.received),
  oldestDue: str(r.oldest_due), lastPaid: str(r.last_paid),
});

const select = `SELECT c.*,
  (SELECT COALESCE(SUM(total), 0) FROM invoices WHERE customer_id = c.id AND status = 'active' AND deleted_at IS NULL) AS billed,
  (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE customer_id = c.id AND deleted_at IS NULL) AS received,
  (SELECT MIN(date) FROM invoices WHERE customer_id = c.id AND status = 'active' AND deleted_at IS NULL AND paid < total) AS oldest_due,
  (SELECT MAX(date) FROM payments WHERE customer_id = c.id AND deleted_at IS NULL) AS last_paid
  FROM customers c`;

export async function listCustomers(biz: Biz) {
  const { rows } = await (await getDb()).execute({ sql: `${select} WHERE c.business = ? AND c.deleted_at IS NULL ORDER BY c.name COLLATE NOCASE`, args: [biz] });
  return rows.map(toCustomer);
}

export async function getCustomer(biz: Biz, id: number) {
  const { rows } = await (await getDb()).execute({ sql: `${select} WHERE c.id = ? AND c.business = ?`, args: [id, biz] });
  return rows[0] ? toCustomer(rows[0]) : null;
}

/** Names and numbers for the "choose a customer" box. */
export async function customerChoices(biz: Biz) {
  const { rows } = await (await getDb()).execute({
    sql: "SELECT id, name, name_ml, aliases, phone FROM customers WHERE business = ? AND deleted_at IS NULL ORDER BY name COLLATE NOCASE",
    args: [biz],
  });
  return rows.map((r) => ({ id: num(r.id), name: str(r.name), nameMl: str(r.name_ml), aliases: str(r.aliases), phone: str(r.phone) }));
}

export type LedgerEntry = { key: string; date: string; kind: "bill" | "payment"; id: number; label: string; method: string; note: string; amount: number; balance: number };

/** Every bill and payment, oldest first, with what was owed after each. */
export async function ledger(customerId: number): Promise<LedgerEntry[]> {
  const db = await getDb();
  const [bills, payments] = await db.batch(
    [
      { sql: "SELECT id, number, date, total, created_at FROM invoices WHERE customer_id = ? AND status = 'active' AND deleted_at IS NULL", args: [customerId] },
      { sql: "SELECT id, date, amount, method, note, created_at FROM payments WHERE customer_id = ? AND deleted_at IS NULL", args: [customerId] },
    ],
    "read",
  );
  const entries = [
    ...bills.rows.map((b) => ({ key: `b${b.id}`, date: str(b.date), at: str(b.created_at), kind: "bill" as const, id: num(b.id), label: str(b.number), method: "", note: "", amount: num(b.total) })),
    ...payments.rows.map((p) => ({ key: `p${p.id}`, date: str(p.date), at: str(p.created_at), kind: "payment" as const, id: num(p.id), label: "", method: str(p.method), note: str(p.note), amount: -num(p.amount) })),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.at.localeCompare(b.at) || a.kind.localeCompare(b.kind));
  let balance = 0;
  return entries.map(({ key, date, kind, id, label, method, note, amount }) => ({ key, date, kind, id, label, method, note, amount, balance: (balance += amount) }));
}
