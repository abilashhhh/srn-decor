import "server-only";
import type { InValue, Row, Transaction } from "@libsql/client";
import { after } from "next/server";
import { z } from "zod";
import { withTx } from "@/lib/db/client";
import { Problem, type K, type Vars } from "@/lib/admin/i18n";
import { can, canUse, type Biz, type Permission, type User } from "@/lib/admin/permissions";
import { records, snapshot, type RecordType, type Snapshot } from "@/lib/admin/records";
import { sendWhatsAppAlert } from "@/lib/admin/whatsapp";

/*
 * Every change in the admin portal goes through perform(). In one database
 * transaction it:
 *
 *   1. checks the person may do this, in this business
 *   2. checks the record belongs to this business
 *   3. makes the change
 *   4. writes the audit log, with the values before and after
 *   5. tells the admins when it matters
 *
 * If a staff member does something that needs approval, step 3 is tried and
 * then undone. That proves the request is possible and shows exactly what
 * would change; the request itself is what gets saved.
 */

export type Ctx = {
  tx: Transaction;
  user: User;
  biz: Biz;
  reason: string;
  can: (need: Permission | "admin") => boolean;
  /** Adds an audit entry for something done along the way (e.g. a customer created with a booking). */
  log: (action: string, type: RecordType, id: number, before: Snapshot | null, after: Snapshot | null) => Promise<void>;
};

export type Result = {
  /** The record changed. Left out when nothing is worth logging. */
  id?: number;
  message?: K;
  vars?: Vars;
  /** Where to go next. */
  href?: string;
  /** Items whose stock may have dropped, to check against their minimum. */
  stock?: number[];
  problems?: string[];
};

// `any` keeps the registry simple; each operation is typed by its own schema.
/* eslint-disable @typescript-eslint/no-explicit-any */
export type Op<S extends z.ZodType = any> = {
  record: RecordType;
  need: Permission | "admin";
  schema: S;
  /** Staff can only ask; an admin has to approve. */
  approval?: boolean | ((input: z.output<S>, user: User) => boolean);
  /** A reason must be given even by an admin. */
  reason?: boolean | ((input: z.output<S>) => boolean);
  /** Replaces the record's fields, so an old request must not undo newer changes. */
  overwrites?: boolean;
  /** Put in the admins' notification list when someone else does it. */
  notify?: boolean;
  /** Writes its own audit entries. */
  silent?: boolean;
  run: (ctx: Ctx, input: z.output<S>) => Promise<Result>;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

export const op = <S extends z.ZodType>(definition: Op<S>) => definition as unknown as Op;

export type Outcome = Result & { pending?: boolean };

const idOf = (input: unknown) => {
  const id = (input as { id?: unknown } | null)?.id;
  return typeof id === "number" && id > 0 ? id : null;
};

const json = (value: unknown) => (value == null ? null : JSON.stringify(value));

export async function audit(
  tx: Transaction,
  user: Pick<User, "id" | "name">,
  biz: Biz | null,
  entry: { action: string; type: RecordType; id: number | null; before?: Snapshot | null; after?: Snapshot | null; label?: string; reason?: string; approvedBy?: string },
) {
  await tx.execute({
    sql: `INSERT INTO audit_log (user_id, user_name, business, action, record_type, record_id, label, before, after, reason, approved_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      user.id, user.name, biz, entry.action, entry.type, entry.id, entry.label ?? entry.after?.Name?.toString() ?? entry.before?.Name?.toString() ?? "",
      json(entry.before), json(entry.after), entry.reason ?? "", entry.approvedBy ?? null,
    ],
  });
}

export async function notify(
  tx: Transaction,
  n: { biz: Biz; kind: string; label: string; href: string; actor?: Pick<User, "id" | "name">; to?: number; dedupe?: string },
) {
  const { rowsAffected } = await tx.execute({
    sql: `INSERT OR IGNORE INTO notifications (business, user_id, actor_id, actor_name, kind, label, href, dedupe) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [n.biz, n.to ?? null, n.actor?.id ?? null, n.actor?.name ?? "", n.kind, n.label, n.href, n.dedupe ?? null],
  });
  return rowsAffected > 0;
}

/** Tells the admins about items that have just reached their minimum. */
async function checkLowStock(tx: Transaction, biz: Biz, ids: number[]) {
  const unique = [...new Set(ids)];
  if (!unique.length) return;
  const { rows } = await tx.execute({
    sql: `SELECT id, name, total_qty - repair_qty - damaged_qty AS usable FROM items
          WHERE id IN (${unique.map(() => "?").join(",")}) AND min_qty > 0 AND total_qty - repair_qty - damaged_qty <= min_qty AND deleted_at IS NULL`,
    args: unique,
  });
  const day = new Date().toISOString().slice(0, 10);
  for (const r of rows) {
    await notify(tx, { biz, kind: "stock.low", label: `${r.name} (${r.usable})`, href: `/admin/inventory/${r.id}`, dedupe: `low:${r.id}:${day}` });
  }
}

/** Runs one operation inside a transaction and logs it. */
export async function execute(
  tx: Transaction,
  name: string,
  definition: Op,
  input: unknown,
  who: { user: User; biz: Biz; reason: string; approvedBy?: User },
) {
  const { user, biz, reason, approvedBy } = who;
  const ctx: Ctx = {
    tx, user, biz, reason,
    can: (need) => can(user, need),
    log: (action, type, id, before, afterwards) => audit(tx, user, biz, { action, type, id, before, after: afterwards, reason, approvedBy: approvedBy?.name }),
  };
  const id = idOf(input);
  const before = id ? await snapshot(tx, definition.record, id, biz) : null;
  if (before?.Deleted && !name.endsWith(".restore")) throw new Problem("This record was deleted.");
  const result = await definition.run(ctx, input);
  const recordId = result.id ?? id;
  const now = recordId && !definition.silent ? await snapshot(tx, definition.record, recordId, biz) : null;
  if (!definition.silent && recordId) {
    await audit(tx, user, biz, { action: name, type: definition.record, id: recordId, before, after: now, reason, approvedBy: approvedBy?.name });
  }
  if (result.stock?.length) await checkLowStock(tx, biz, result.stock);
  return { result, before, after: now, recordId };
}

class Undo extends Error {
  constructor(readonly found: { before: Snapshot | null; after: Snapshot | null; recordId: number | null }) {
    super("undo");
  }
}

export async function perform(name: string, definition: Op, raw: unknown, who: { user: User; biz: Biz; reason: string; key: string }): Promise<Outcome> {
  const { user, biz, key } = who;
  if (!can(user, definition.need) || !canUse(user, biz)) throw new Problem("You don't have permission to do that.");
  const input = await definition.schema.parseAsync(raw);
  // Photos can't wait in a request, so staff requests go without them.
  if (user.role !== "admin" && definition.approval && input && typeof input === "object") delete (input as { photo?: unknown }).photo;
  const reason = who.reason.trim().slice(0, 300);

  const asks = user.role !== "admin" && (typeof definition.approval === "function" ? definition.approval(input, user) : Boolean(definition.approval));
  const needsReason = asks || (typeof definition.reason === "function" ? definition.reason(input) : Boolean(definition.reason));
  if (needsReason && reason.length < 3) throw new Problem("Please write a reason.", undefined, "reason");

  // The same form sent twice (a slow connection, a double tap) is only saved once.
  const already = async (tx: Transaction) => {
    if (!key) return null;
    const { rows } = await tx.execute({ sql: "SELECT result FROM op_keys WHERE key = ?", args: [`${user.id}:${key}`] });
    return rows[0] ? (JSON.parse(String(rows[0].result)) as Outcome) : null;
  };
  const remember = async (tx: Transaction, outcome: Outcome) => {
    if (key) await tx.execute({ sql: "INSERT INTO op_keys (key, result) VALUES (?, ?)", args: [`${user.id}:${key}`, JSON.stringify(outcome)] });
    return outcome;
  };

  if (!asks) {
    let alert = "";
    const outcome = await withTx(async (tx) => {
      const earlier = await already(tx);
      if (earlier) return earlier;
      const { result, after: now, before, recordId } = await execute(tx, name, definition, input, { user, biz, reason });
      if (definition.notify && recordId) {
        const label = String(now?.Name ?? before?.Name ?? "");
        await notify(tx, { biz, kind: name, label, href: records[definition.record].href(recordId), actor: user });
        if (user.role !== "admin") alert = `${user.name}: ${name} · ${label}`;
      }
      return remember(tx, result);
    });
    if (alert) after(() => sendWhatsAppAlert(alert));
    return outcome;
  }

  // Try it, note what would change, and undo it.
  let found: Undo["found"];
  try {
    const earlier = await withTx(async (tx) => {
      const done = await already(tx);
      if (done) return done;
      throw new Undo(await execute(tx, name, definition, input, { user, biz, reason }));
    });
    return earlier;
  } catch (error) {
    if (!(error instanceof Undo)) throw error;
    found = error.found;
  }
  const id = idOf(input);
  const label = String(found.before?.Name ?? found.after?.Name ?? "");
  const outcome = await withTx(async (tx) => {
    if (id) {
      const { rows } = await tx.execute({
        sql: "SELECT 1 FROM approvals WHERE record_type = ? AND record_id = ? AND op = ? AND status = 'pending' AND requested_by = ?",
        args: [definition.record, id, name, user.id],
      });
      if (rows.length) throw new Problem("You have already asked for this. Please wait for an admin.");
    }
    const made = await tx.execute({
      sql: `INSERT INTO approvals (business, op, record_type, record_id, label, payload, before, after, reason, requested_by, requested_name)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [biz, name, definition.record, id, label, JSON.stringify(input), json(found.before), json(found.after), reason, user.id, user.name],
    });
    await audit(tx, user, biz, { action: `${name}.asked`, type: definition.record, id, before: found.before, after: found.after, label, reason });
    await notify(tx, { biz, kind: "approval.asked", label, href: `/admin/approvals#request-${made.lastInsertRowid}`, actor: user });
    return remember(tx, { pending: true, message: "Sent to an admin for approval." });
  });
  after(() => sendWhatsAppAlert(`${user.name}: approval needed · ${label}`));
  return outcome;
}

/* ------------------------------------------------------------------ */
/*  Small helpers shared by the operations                             */
/* ------------------------------------------------------------------ */

export const num = (v: unknown) => (typeof v === "number" ? v : Number(v ?? 0));
export const str = (v: unknown) => (v == null ? "" : String(v));

export async function one(tx: Transaction, sql: string, ...args: InValue[]): Promise<Row | undefined> {
  return (await tx.execute({ sql, args })).rows[0];
}

export async function insert(tx: Transaction, table: string, values: Record<string, InValue>) {
  const keys = Object.keys(values);
  const { lastInsertRowid } = await tx.execute({
    sql: `INSERT INTO ${table} (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`,
    args: Object.values(values),
  });
  return Number(lastInsertRowid);
}

export async function update(tx: Transaction, table: string, id: number, values: Record<string, InValue>) {
  const keys = Object.keys(values);
  await tx.execute({
    sql: `UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = datetime('now') WHERE id = ?`,
    args: [...Object.values(values), id],
  });
}

/** Marks a record deleted. The row stays, with who, when and why. */
export async function softDelete(ctx: Ctx, table: string, id: number) {
  await ctx.tx.execute({
    sql: `UPDATE ${table} SET deleted_at = datetime('now'), deleted_by = ?, delete_reason = ? WHERE id = ? AND deleted_at IS NULL`,
    args: [ctx.user.name, ctx.reason, id],
  });
}

export async function undelete(ctx: Ctx, table: string, id: number) {
  const { rowsAffected } = await ctx.tx.execute({
    sql: `UPDATE ${table} SET deleted_at = NULL, deleted_by = NULL, delete_reason = NULL WHERE id = ? AND deleted_at IS NOT NULL`,
    args: [id],
  });
  if (!rowsAffected) throw new Problem("This isn't deleted.");
}
