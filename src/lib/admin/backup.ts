import "server-only";
import { gunzipSync, gzipSync } from "node:zlib";
import type { InStatement, InValue, ResultSet, Transaction } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import { notify } from "@/lib/admin/core";
import { Problem } from "@/lib/admin/i18n";
import { addDays, today } from "@/lib/dates";

/*
 * Backups: every record as compressed JSON, made once a day and kept in the
 * database, ready to download or restore. They protect against mistakes; for
 * a copy that survives losing the database itself, download one now and then
 * or set BACKUP_EMAIL to have each one emailed.
 *
 * Photos, sign-in accounts and passwords are not included. Accounts are left
 * alone by a restore, and so is the audit log: it only ever grows.
 */

// Parents before children, so rows can be put back in this order.
const restored = [
  "customers", "items", "enquiries", "bookings", "booking_items", "orders", "order_items", "receipts", "receipt_items", "stock_movements",
  "invoices", "invoice_items", "payments", "cash_entries", "employees", "attendance", "wage_payments", "approvals", "settings",
];
const dumped = [...restored, "audit_log"];

type Table = { columns: string[]; rows: InValue[][] };
type Dump = { app: "srn"; version: 1; madeAt: string; tables: Record<string, Table> };

type Reader = (statements: InStatement[]) => Promise<ResultSet[]>;

async function dump(read: Reader) {
  const results = await read(dumped.map((t) => `SELECT * FROM ${t}`));
  const tables: Record<string, Table> = {};
  let rows = 0;
  results.forEach((r, i) => {
    rows += r.rows.length;
    tables[dumped[i]] = { columns: r.columns, rows: r.rows.map((row) => r.columns.map((_, c) => row[c] as InValue)) };
  });
  const content: Dump = { app: "srn", version: 1, madeAt: new Date().toISOString(), tables };
  return { data: gzipSync(JSON.stringify(content)), rows };
}

const store = (kind: string, by: string, made: { data: Buffer; rows: number }) => ({
  sql: "INSERT INTO backups (kind, size, rows, data, created_by) VALUES (?, ?, ?, ?, ?)",
  args: [kind, made.data.length, made.rows, new Uint8Array(made.data), by],
});

// Keeps the last 14 daily backups and the last 10 of the others.
const prune = ["daily", "other"].map(
  (kind) => `DELETE FROM backups WHERE kind ${kind === "daily" ? "=" : "!="} 'daily' AND id NOT IN
    (SELECT id FROM backups WHERE kind ${kind === "daily" ? "=" : "!="} 'daily' ORDER BY id DESC LIMIT ${kind === "daily" ? 14 : 10})`,
);

export async function backUp(tx: Transaction, kind: "manual" | "before-restore", by: string) {
  await tx.execute(store(kind, by, await dump((s) => tx.batch(s))));
  await tx.batch(prune);
}

export async function listBackups() {
  const { rows } = await (await getDb()).execute("SELECT id, kind, size, rows, created_by, created_at FROM backups ORDER BY id DESC");
  return rows.map((r) => ({ id: Number(r.id), kind: String(r.kind), size: Number(r.size), rows: Number(r.rows), by: String(r.created_by), at: String(r.created_at) }));
}

export async function getBackup(id: number) {
  const { rows } = await (await getDb()).execute({ sql: "SELECT data, created_at FROM backups WHERE id = ?", args: [id] });
  return rows[0]?.data instanceof ArrayBuffer ? { data: rows[0].data, at: String(rows[0].created_at) } : null;
}

export function readDump(file: Uint8Array): Dump {
  try {
    const content = JSON.parse(gunzipSync(file, { maxOutputLength: 400_000_000 }).toString("utf8")) as Dump;
    if (content.app !== "srn" || content.version !== 1 || !content.tables?.items || !content.tables.invoices) throw new Error();
    return content;
  } catch {
    throw new Problem("That isn't a backup file from this app.");
  }
}

/** Puts every record back as it was in the backup. Runs inside one transaction, so it all happens or none of it. */
export async function restore(tx: Transaction, content: Dump) {
  const columnsNow = new Map<string, Set<string>>();
  for (const table of restored) {
    const { rows } = await tx.execute(`PRAGMA table_info(${table})`);
    columnsNow.set(table, new Set(rows.map((r) => String(r.name))));
  }
  const statements: InStatement[] = [];
  // Items are updated in place, because deleting one would take its photo with it.
  for (const table of [...restored].reverse()) if (table !== "items") statements.push(`DELETE FROM ${table}`);
  const itemIds = content.tables.items.rows.map((r) => Number(r[content.tables.items.columns.indexOf("id")]));
  statements.push({ sql: "DELETE FROM items WHERE id NOT IN (SELECT value FROM json_each(?))", args: [JSON.stringify(itemIds)] });

  for (const table of restored) {
    const saved = content.tables[table];
    if (!saved?.rows.length) continue;
    const keep = saved.columns.map((name, i) => ({ name, i })).filter((c) => columnsNow.get(table)!.has(c.name));
    const names = keep.map((c) => c.name);
    const tail = table === "items" ? ` ON CONFLICT (id) DO UPDATE SET ${names.filter((n) => n !== "id").map((n) => `${n} = excluded.${n}`).join(", ")}` : "";
    for (let at = 0; at < saved.rows.length; at += 50) {
      const part = saved.rows.slice(at, at + 50);
      statements.push({
        sql: `INSERT INTO ${table} (${names.join(", ")}) VALUES ${part.map(() => `(${names.map(() => "?").join(", ")})`).join(", ")}${tail}`,
        args: part.flatMap((row) => keep.map((c) => row[c.i])),
      });
    }
  }
  for (let at = 0; at < statements.length; at += 40) await tx.batch(statements.slice(at, at + 40));
}

/* ------------------------------------------------------------------ */
/*  Once a day                                                         */
/* ------------------------------------------------------------------ */

async function email(data: Buffer) {
  const { RESEND_API_KEY: key, BACKUP_EMAIL: to } = process.env;
  if (!key || !to) return;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM_EMAIL || "SRN <onboarding@resend.dev>",
      to: to.split(",").map((s) => s.trim()),
      subject: `SRN backup ${today()}`,
      text: "The daily backup is attached. Keep it somewhere safe: it holds customer details.",
      attachments: [{ filename: `srn-backup-${today()}.json.gz`, content: data.toString("base64") }],
    }),
  });
  if (!res.ok) console.error("[backup] email failed:", res.status);
}

const sqlStamp = (ms: number) => new Date(ms).toISOString().slice(0, 19).replace("T", " ");
let lastRun = 0;

/**
 * The daily backup and overdue reminders. Runs from the scheduled job, and
 * also when someone opens the portal, so it happens even without a schedule.
 */
export async function dailyWork(force = false) {
  if (!force && Date.now() - lastRun < 30 * 60 * 1000) return;
  lastRun = Date.now();
  const db = await getDb();
  const date = today();

  const overdue = await db.batch(
    [
      { sql: "SELECT id, title AS name, end_date AS due FROM bookings WHERE status = 'out' AND end_date < ? AND deleted_at IS NULL", args: [date] },
      {
        sql: "SELECT o.id, c.name, o.due_date AS due FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.status = 'out' AND o.due_date < ? AND o.deleted_at IS NULL",
        args: [date],
      },
    ],
    "read",
  );
  for (const [i, { rows }] of overdue.entries()) {
    const biz = i ? "scaff" : "decor";
    for (const r of rows) {
      await notify(db as unknown as Transaction, {
        biz, kind: "overdue", label: String(r.name), href: `/admin/${i ? "orders" : "bookings"}/${r.id}`, dedupe: `overdue:${biz}:${r.id}:${r.due}`,
      });
    }
  }

  const recent = await db.execute({ sql: "SELECT 1 FROM backups WHERE kind = 'daily' AND created_at > ? LIMIT 1", args: [sqlStamp(Date.now() - 20 * 36e5)] });
  if (recent.rows.length) return;
  const made = await dump((s) => db.batch(s, "read"));
  // Checked again while saving, in case two people opened the portal together.
  const { rowsAffected } = await db.execute({
    sql: `INSERT INTO backups (kind, size, rows, data) SELECT 'daily', ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM backups WHERE kind = 'daily' AND created_at > ?)`,
    args: [made.data.length, made.rows, new Uint8Array(made.data), sqlStamp(Date.now() - 20 * 36e5)],
  });
  if (!rowsAffected) return;
  await db.batch([...prune, { sql: "DELETE FROM op_keys WHERE created_at < ?", args: [`${addDays(date, -7)} 00:00:00`] }], "write");
  await email(made.data);
}
