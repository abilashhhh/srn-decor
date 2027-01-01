import "server-only";
import { getDb } from "@/lib/db/client";
import type { Biz } from "@/lib/admin/permissions";

/* Money in and out: the cashbook and the reports both read from here. */

const num = (v: unknown) => Number(v ?? 0);
const str = (v: unknown) => (v == null ? "" : String(v));

export const expenseTypes = ["Transport", "Repairs", "Purchases", "Rent", "Fuel", "Food", "Other"] as const;
export const incomeTypes = ["Owner added money", "Other"] as const;
/** Expenses that go into the stock itself. */
export const stockExpenses = ["Repairs", "Purchases"];

export type CashLine = {
  key: string; id: number; kind: "payment" | "cash" | "wage"; date: string; amount: number; method: string; title: string; note: string; by: string; href: string; at: string;
};

const moneySql = `
  SELECT 'payment' AS kind, p.id, p.date, p.amount, p.method, c.name AS title, p.note, p.created_by, p.created_at, p.customer_id AS ref
    FROM payments p JOIN customers c ON c.id = p.customer_id WHERE p.business = :biz AND p.deleted_at IS NULL
  UNION ALL SELECT 'cash', id, date, CASE direction WHEN 'in' THEN amount ELSE -amount END, method, category, note, created_by, created_at, 0
    FROM cash_entries WHERE business = :biz AND deleted_at IS NULL
  UNION ALL SELECT 'wage', w.id, w.pay_date, -w.amount, w.method, e.name, w.note, w.created_by, w.created_at, w.employee_id
    FROM wage_payments w JOIN employees e ON e.id = w.employee_id WHERE w.business = :biz AND w.deleted_at IS NULL`;

/** The cashbook for a period: what there was, every entry, and what is left. */
export async function cashbook(biz: Biz, from: string, to: string) {
  const db = await getDb();
  const [before, lines] = await db.batch(
    [
      { sql: `SELECT method, SUM(amount) AS n FROM (${moneySql}) WHERE date < :from GROUP BY method`, args: { biz, from } },
      { sql: `SELECT * FROM (${moneySql}) WHERE date BETWEEN :from AND :to ORDER BY date DESC, created_at DESC`, args: { biz, from, to } },
    ],
    "read",
  );
  const entries = lines.rows.map((r): CashLine => ({
    key: `${r.kind}${r.id}`, id: num(r.id), kind: str(r.kind) as CashLine["kind"], date: str(r.date), amount: num(r.amount), method: str(r.method), title: str(r.title), note: str(r.note), by: str(r.created_by), at: str(r.created_at),
    href: r.kind === "payment" ? `/admin/customers/${r.ref}` : r.kind === "wage" ? `/admin/employees/${r.ref}` : "",
  }));
  const opening = before.rows.reduce((sum, r) => sum + num(r.n), 0);
  const inHand: Record<string, number> = { cash: 0, upi: 0, bank: 0 };
  for (const r of before.rows) inHand[str(r.method)] += num(r.n);
  for (const e of entries) inHand[e.method] += e.amount;
  const received = entries.filter((e) => e.amount > 0).reduce((n, e) => n + e.amount, 0);
  const spent = -entries.filter((e) => e.amount < 0).reduce((n, e) => n + e.amount, 0);
  return { opening, entries, received, spent, closing: opening + received - spent, inHand };
}

/** Everything the report page, its PDF and its Excel file show. */
export async function report(biz: Biz, from: string, to: string) {
  const db = await getDb();
  const args = { biz, from, to };
  const [days, billed, due, expenses, methods] = await db.batch(
    [
      {
        sql: `SELECT date, SUM(CASE WHEN kind = 'payment' THEN amount ELSE 0 END) AS collected, -SUM(CASE WHEN kind = 'cash' AND amount < 0 THEN amount ELSE 0 END) AS expenses,
                -SUM(CASE WHEN kind = 'wage' THEN amount ELSE 0 END) AS wages FROM (${moneySql}) WHERE date BETWEEN :from AND :to GROUP BY date ORDER BY date DESC`,
        args,
      },
      { sql: "SELECT COUNT(*) AS n, COALESCE(SUM(total), 0) AS total, COALESCE(SUM(tax), 0) AS tax FROM invoices WHERE business = :biz AND date BETWEEN :from AND :to AND status = 'active' AND deleted_at IS NULL", args },
      {
        sql: `SELECT c.id, c.name, c.phone, SUM(v.total - v.paid) AS due, MIN(v.date) AS since FROM invoices v JOIN customers c ON c.id = v.customer_id
              WHERE v.business = :biz AND v.status = 'active' AND v.deleted_at IS NULL AND v.paid < v.total GROUP BY c.id ORDER BY due DESC`,
        args: { biz },
      },
      { sql: "SELECT category, SUM(amount) AS n FROM cash_entries WHERE business = :biz AND direction = 'out' AND date BETWEEN :from AND :to AND deleted_at IS NULL GROUP BY category ORDER BY n DESC", args },
      { sql: "SELECT method, SUM(amount) AS n FROM payments WHERE business = :biz AND date BETWEEN :from AND :to AND deleted_at IS NULL GROUP BY method ORDER BY n DESC", args },
    ],
    "read",
  );
  const daily = days.rows.map((r) => ({ date: str(r.date), collected: num(r.collected), expenses: num(r.expenses), wages: num(r.wages) }));
  const byMonth = new Map<string, { month: string; collected: number; expenses: number; wages: number }>();
  for (const d of daily) {
    const month = d.date.slice(0, 7);
    const m = byMonth.get(month) ?? { month, collected: 0, expenses: 0, wages: 0 };
    byMonth.set(month, { month, collected: m.collected + d.collected, expenses: m.expenses + d.expenses, wages: m.wages + d.wages });
  }
  const sum = (pick: (d: (typeof daily)[number]) => number) => daily.reduce((n, d) => n + pick(d), 0);
  const categories = expenses.rows.map((r) => ({ name: str(r.category), amount: num(r.n) }));
  const outstanding = due.rows.map((r) => ({ id: num(r.id), name: str(r.name), phone: str(r.phone), due: num(r.due), since: str(r.since) }));
  return {
    daily,
    monthly: [...byMonth.values()],
    bills: num(billed.rows[0].n),
    billed: num(billed.rows[0].total),
    tax: num(billed.rows[0].tax),
    collected: sum((d) => d.collected),
    expenses: sum((d) => d.expenses),
    wages: sum((d) => d.wages),
    stockExpenses: categories.filter((c) => stockExpenses.includes(c.name)).reduce((n, c) => n + c.amount, 0),
    categories,
    methods: methods.rows.map((r) => ({ name: str(r.method), amount: num(r.n) })),
    outstanding,
    outstandingTotal: outstanding.reduce((n, o) => n + o.due, 0),
  };
}
export type Report = Awaited<ReturnType<typeof report>>;
