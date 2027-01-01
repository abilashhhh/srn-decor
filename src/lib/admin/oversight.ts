import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import { toUser } from "@/lib/admin/auth";
import { can, canUse, businesses, type Biz, type User } from "@/lib/admin/permissions";
import { isRecordType, records, removableTypes, type RecordType, type Snapshot } from "@/lib/admin/records";

/* What the admins watch over: requests, history, deleted records, notifications, accounts. */

const num = (v: unknown) => Number(v ?? 0);
const str = (v: unknown) => (v == null ? "" : String(v));
const parse = (v: unknown): Snapshot | null => (v ? (JSON.parse(str(v)) as Snapshot) : null);

export type Request = {
  id: number; op: string; type: RecordType; recordId: number | null; label: string; before: Snapshot | null; after: Snapshot | null; reason: string; status: "pending" | "approved" | "rejected";
  by: string; at: string; decidedBy: string; decidedAt: string; note: string;
};

const toRequest = (r: Row): Request => ({
  id: num(r.id), op: str(r.op), type: str(r.record_type) as RecordType, recordId: r.record_id == null ? null : num(r.record_id), label: str(r.label), before: parse(r.before), after: parse(r.after),
  reason: str(r.reason), status: str(r.status) as Request["status"], by: str(r.requested_name), at: str(r.created_at), decidedBy: str(r.decided_name), decidedAt: str(r.decided_at), note: str(r.decision_note),
});

/** Admins see every request; staff see their own. */
export async function listRequests(user: User, biz: Biz, view: "pending" | "done") {
  const { rows } = await (await getDb()).execute({
    sql: `SELECT * FROM approvals WHERE business = :biz AND status ${view === "pending" ? "=" : "!="} 'pending' AND (:mine = 0 OR requested_by = :mine) ORDER BY id DESC LIMIT 200`,
    args: { biz, mine: user.role === "admin" ? 0 : user.id },
  });
  return rows.map(toRequest);
}

/** What has been asked about one record and not answered yet. */
export async function pendingFor(type: RecordType, id: number) {
  const { rows } = await (await getDb()).execute({ sql: "SELECT * FROM approvals WHERE record_type = ? AND record_id = ? AND status = 'pending' ORDER BY id", args: [type, id] });
  return rows.map(toRequest);
}

export type LogEntry = {
  id: number; at: string; by: string; business: Biz | null; action: string; type: string; recordId: number | null; label: string; before: Snapshot | null; after: Snapshot | null; reason: string; approvedBy: string;
};

const toEntry = (r: Row): LogEntry => ({
  id: num(r.id), at: str(r.at), by: str(r.user_name), business: (r.business ?? null) as Biz | null, action: str(r.action), type: str(r.record_type), recordId: r.record_id ? num(r.record_id) : null,
  label: str(r.label), before: parse(r.before), after: parse(r.after), reason: str(r.reason), approvedBy: str(r.approved_by),
});

export type LogFilter = { user?: string; type?: string; from?: string; to?: string; before?: number };

/** The activity timeline for one business, plus sign-ins and account changes. */
export async function activity(biz: Biz, f: LogFilter = {}, limit = 60) {
  const { rows } = await (await getDb()).execute({
    // Dates are Kerala days; the log is kept in UTC.
    sql: `SELECT * FROM audit_log WHERE (business = :biz OR business IS NULL) AND (:user = '' OR user_name = :user) AND (:type = '' OR record_type = :type)
          AND (:from = '' OR date(at, '+330 minutes') >= :from) AND (:to = '' OR date(at, '+330 minutes') <= :to) AND (:before = 0 OR id < :before) ORDER BY id DESC LIMIT :limit`,
    args: { biz, user: f.user ?? "", type: f.type ?? "", from: f.from ?? "", to: f.to ?? "", before: f.before ?? 0, limit },
  });
  return rows.map(toEntry);
}

export async function historyOf(type: RecordType, id: number) {
  const { rows } = await (await getDb()).execute({ sql: "SELECT * FROM audit_log WHERE record_type = ? AND record_id = ? ORDER BY id DESC LIMIT 100", args: [type, id] });
  return rows.map(toEntry);
}

export async function peopleInLog() {
  const { rows } = await (await getDb()).execute("SELECT DISTINCT user_name FROM audit_log ORDER BY user_name");
  return rows.map((r) => str(r.user_name));
}

export type Deleted = { type: RecordType; id: number; label: string; at: string; by: string; reason: string; snapshot: Snapshot | null };

export async function deletedRecords(biz: Biz): Promise<Deleted[]> {
  const db = await getDb();
  const results = await db.batch(
    removableTypes.map((type) => ({
      sql: `SELECT d.id, d.deleted_at, d.deleted_by, d.delete_reason,
              (SELECT a.label FROM audit_log a WHERE a.record_type = ? AND a.record_id = d.id AND a.label != '' ORDER BY a.id DESC LIMIT 1) AS label,
              (SELECT a.before FROM audit_log a WHERE a.record_type = ? AND a.record_id = d.id AND a.action = ? ORDER BY a.id DESC LIMIT 1) AS was
            FROM ${records[type].table} d WHERE d.deleted_at IS NOT NULL AND d.business IN (?, 'both') ORDER BY d.deleted_at DESC LIMIT 200`,
      args: [type, type, `${type}.delete`, biz],
    })),
    "read",
  );
  return results
    .flatMap(({ rows }, i) =>
      rows.map((r) => ({
        type: removableTypes[i], id: num(r.id), label: str(r.label) || `#${r.id}`, at: str(r.deleted_at), by: str(r.deleted_by), reason: str(r.delete_reason), snapshot: parse(r.was),
      })),
    )
    .sort((a, b) => b.at.localeCompare(a.at));
}

/* ------------------------------------------------------------------ */

export type Notification = { id: number; kind: string; label: string; href: string; by: string; at: string; unread: boolean };

// Admins get everything that isn't addressed to someone else, except their own doings.
const mine = `n.business = :biz AND (n.user_id = :user OR (n.user_id IS NULL AND :admin = 1 AND COALESCE(n.actor_id, 0) != :user))`;
const seenSql = `COALESCE((SELECT last_id FROM notification_seen s WHERE s.user_id = :user AND s.business = :biz), 0)`;

export async function notifications(user: User, biz: Biz): Promise<Notification[]> {
  const { rows } = await (await getDb()).execute({
    sql: `SELECT n.*, n.id > ${seenSql} AS unread FROM notifications n WHERE ${mine} ORDER BY n.id DESC LIMIT 100`,
    args: { biz, user: user.id, admin: user.role === "admin" ? 1 : 0 },
  });
  return rows.map((r) => ({ id: num(r.id), kind: str(r.kind), label: str(r.label), href: str(r.href), by: str(r.actor_name), at: str(r.created_at), unread: num(r.unread) === 1 }));
}

export type Counts = { unread: number; approvals: number; enquiries: number };

/** The little numbers in the navigation, for each business this person can open. */
export async function badges(user: User): Promise<Partial<Record<Biz, Counts>>> {
  const open = businesses.filter((biz) => canUse(user, biz));
  const admin = user.role === "admin" ? 1 : 0;
  const results = await (await getDb()).batch(
    open.map((biz) => ({
      sql: `SELECT (SELECT COUNT(*) FROM notifications n WHERE ${mine} AND n.id > ${seenSql}) AS unread,
              (SELECT COUNT(*) FROM approvals WHERE business = :biz AND status = 'pending' AND (:admin = 1 OR requested_by = :user)) AS approvals,
              (SELECT COUNT(*) FROM enquiries WHERE business = :biz AND status = 'new' AND deleted_at IS NULL) AS enquiries`,
      args: { biz, user: user.id, admin },
    })),
    "read",
  );
  return Object.fromEntries(
    open.map((biz, i) => {
      const r = results[i].rows[0];
      return [biz, { unread: num(r.unread), approvals: num(r.approvals), enquiries: can(user, "enquiries") ? num(r.enquiries) : 0 }];
    }),
  );
}

/* ------------------------------------------------------------------ */

const toAccount = (r: Row) => ({
  ...toUser(r), active: num(r.active) === 1, employeeId: r.employee_id == null ? null : num(r.employee_id), employee: str(r.employee), lastLogin: str(r.last_login_at),
});
export type Account = ReturnType<typeof toAccount>;
const accountSql = "SELECT u.*, e.name AS employee FROM users u LEFT JOIN employees e ON e.id = u.employee_id";

export async function listAccounts() {
  const { rows } = await (await getDb()).execute(`${accountSql} ORDER BY u.active DESC, u.role, u.name COLLATE NOCASE`);
  return rows.map(toAccount);
}

export async function getAccount(id: number) {
  const { rows } = await (await getDb()).execute({ sql: `${accountSql} WHERE u.id = ?`, args: [id] });
  return rows[0] ? toAccount(rows[0]) : null;
}

export const recordHref = (type: string, id: number | null) => (isRecordType(type) && id ? records[type].href(id) : null);
