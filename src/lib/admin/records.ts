import "server-only";
import type { Row, Transaction } from "@libsql/client";
import { Problem, type K } from "@/lib/admin/i18n";
import { bizShort, permissions, type Biz } from "@/lib/admin/permissions";
import { rupees } from "@/lib/admin/money";
import { formatDay } from "@/lib/dates";

/*
 * The kinds of record, and how each one is written down in the audit log and
 * in approval requests: plain labels and values a person can read, so an old
 * entry still makes sense years later.
 */

export type Snapshot = Record<string, string | number | string[]>;

type Definition = {
  table: string;
  label: K;
  /** Rows with no business (user accounts) are for admins only. */
  shared?: boolean;
  href: (id: number) => string;
  describe: (tx: Transaction, row: Row) => Promise<Snapshot> | Snapshot;
  /** Can be deleted and brought back. */
  removable?: boolean;
};

const s = (v: unknown) => (v == null ? "" : String(v));
const n = (v: unknown) => Number(v ?? 0);
const day = (v: unknown) => (v ? formatDay(s(v)) : "");

async function lines(tx: Transaction, sql: string, id: unknown, text: (r: Row) => string) {
  return (await tx.execute({ sql, args: [Number(id)] })).rows.map(text);
}

async function nameOf(tx: Transaction, table: "customers" | "employees", id: unknown) {
  const { rows } = await tx.execute({ sql: `SELECT name FROM ${table} WHERE id = ?`, args: [Number(id)] });
  return s(rows[0]?.name);
}

const bookingStatus: Record<string, K> = { reserved: "Reserved", out: "Out at event", returned: "Returned", cancelled: "Cancelled" };
const orderStatus: Record<string, K> = { pending: "Pending", out: "With customer", returned: "Returned", cancelled: "Cancelled" };
const methods: Record<string, K> = { cash: "Cash", upi: "UPI", bank: "Bank transfer" };
const attendanceStatus: Record<string, K> = { present: "Present", half: "Half day", absent: "Absent" };

const definitions = {
  item: {
    table: "items",
    label: "Item",
    removable: true,
    href: (id) => `/admin/inventory/${id}`,
    describe: (_, r) => ({
      Name: s(r.name), "Malayalam name": s(r.name_ml), "Other names": s(r.aliases), Category: s(r.category), Unit: s(r.unit), Owned: n(r.total_qty),
      "In repair": n(r.repair_qty), ...(r.business === "scaff" ? { Damaged: n(r.damaged_qty), "Rent per day": rupees(n(r.rate)) } : {}),
      "Keep at least": n(r.min_qty), "Stored at": s(r.location), Notes: s(r.notes), ...(n(r.archived) ? { Status: "Archived" } : {}),
    }),
  },
  booking: {
    table: "bookings",
    label: "Booking",
    removable: true,
    href: (id) => `/admin/bookings/${id}`,
    describe: async (tx, r) => ({
      Name: s(r.title), Status: bookingStatus[s(r.status)], Customer: s(r.client_name), Phone: s(r.client_phone), Venue: s(r.venue),
      From: day(r.start_date), Until: day(r.end_date), Notes: s(r.notes),
      Items: await lines(tx, "SELECT i.name, bi.* FROM booking_items bi JOIN items i ON i.id = bi.item_id WHERE bi.booking_id = ? ORDER BY i.name", r.id,
        (l) => `${l.name} × ${l.qty}${l.returned_qty == null ? "" : ` (↩ ${l.returned_qty}${n(l.damaged_qty) ? `, ✕ ${l.damaged_qty}` : ""})`}`),
    }),
  },
  enquiry: {
    table: "enquiries",
    label: "Enquiry",
    removable: true,
    href: (id) => `/admin/enquiries#enquiry-${id}`,
    describe: (_, r) => ({
      Name: s(r.name), Status: ({ new: "New", contacted: "Contacted", booked: "Booked", closed: "Closed" } as Record<string, K>)[s(r.status)], Phone: s(r.phone),
      Event: s(r.event_type), Date: day(r.event_date), Place: s(r.location), Message: s(r.message), Notes: s(r.notes),
    }),
  },
  customer: {
    table: "customers",
    label: "Customer",
    removable: true,
    href: (id) => `/admin/customers/${id}`,
    describe: (_, r) => ({ Name: s(r.name), "Malayalam name": s(r.name_ml), "Other names": s(r.aliases), Phone: s(r.phone), Address: s(r.address), Notes: s(r.notes) }),
  },
  order: {
    table: "orders",
    label: "Order",
    removable: true,
    href: (id) => `/admin/orders/${id}`,
    describe: async (tx, r) => ({
      Name: `#${r.id} ${await nameOf(tx, "customers", r.customer_id)}`, Status: orderStatus[s(r.status)], Site: s(r.site),
      From: day(r.start_date), "Return by": day(r.due_date), Notes: s(r.notes),
      Items: await lines(tx, "SELECT i.name, oi.* FROM order_items oi JOIN items i ON i.id = oi.item_id WHERE oi.order_id = ? ORDER BY i.position = 0, i.position, i.id", r.id,
        (l) => `${l.name} × ${l.qty} (→ ${l.sent}, ↩ ${l.returned}${n(l.damaged) ? `, ✕ ${l.damaged}` : ""}${n(l.missing) ? `, ? ${l.missing}` : ""}) ${rupees(n(l.rate))}`),
    }),
  },
  invoice: {
    table: "invoices",
    label: "Bill",
    removable: true,
    href: (id) => `/admin/bills/${id}`,
    describe: async (tx, r) => ({
      Name: `#${r.number} ${await nameOf(tx, "customers", r.customer_id)}`, Date: day(r.date), ...(r.status === "cancelled" ? { Status: "Cancelled" } : {}),
      Items: await lines(tx, "SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id", r.id,
        (l) => `${l.description}: ${l.qty} ${l.unit} × ${rupees(n(l.rate))} = ${rupees(n(l.amount))}`),
      Discount: rupees(n(r.discount)), "Extra charges": `${rupees(n(r.extra))} ${s(r.extra_label)}`.trim(), Tax: `${rupees(n(r.tax))} (${n(r.tax_rate)}%)`,
      Total: rupees(n(r.total)), Paid: rupees(n(r.paid)), Notes: s(r.notes),
    }),
  },
  payment: {
    table: "payments",
    label: "Payment received",
    removable: true,
    href: (id) => `/admin/cashbook?payment=${id}`,
    describe: async (tx, r) => ({
      Name: `${rupees(n(r.amount))} · ${await nameOf(tx, "customers", r.customer_id)}`, Amount: rupees(n(r.amount)), Date: day(r.date),
      "Paid by": methods[s(r.method)], Notes: s(r.note),
    }),
  },
  cash: {
    table: "cash_entries",
    label: "Cashbook entry",
    removable: true,
    href: (id) => `/admin/cashbook?entry=${id}`,
    describe: (_, r) => ({
      Name: `${rupees(n(r.amount))} · ${s(r.note) || s(r.category)}`, Type: r.direction === "in" ? "Money in" : "Expense", Category: s(r.category),
      Amount: rupees(n(r.amount)), Date: day(r.date), "Paid by": methods[s(r.method)], Notes: s(r.note),
    }),
  },
  employee: {
    table: "employees",
    label: "Employee",
    removable: true,
    href: (id) => `/admin/employees/${id}`,
    describe: (_, r) => ({
      Name: s(r.name), "Malayalam name": s(r.name_ml), "Employee ID": s(r.code), Phone: s(r.phone), Address: s(r.address), "Joined on": day(r.joined),
      Business: r.business === "both" ? "Both businesses" : bizShort[r.business as Biz], "Daily wage": rupees(n(r.daily_wage)), Notes: s(r.notes),
      Status: n(r.active) ? "Active" : "Not active",
    }),
  },
  attendance: {
    table: "attendance",
    label: "Attendance",
    href: () => "/admin/attendance",
    describe: async (tx, r) => ({
      Name: `${await nameOf(tx, "employees", r.employee_id)} · ${day(r.date)}`, Status: attendanceStatus[s(r.status)], "Check-in": s(r.check_in),
      "Check-out": s(r.check_out), "Wage for the day": rupees(n(r.wage)), Notes: s(r.note),
    }),
  },
  wage: {
    table: "wage_payments",
    label: "Wage payment",
    removable: true,
    href: (id) => `/admin/cashbook?wage=${id}`,
    describe: async (tx, r) => ({
      Name: `${rupees(n(r.amount))} · ${await nameOf(tx, "employees", r.employee_id)}`, "For the day": day(r.work_date), Amount: rupees(n(r.amount)),
      "Paid on": day(r.pay_date), "Paid by": methods[s(r.method)], Notes: s(r.note),
    }),
  },
  user: {
    table: "users",
    label: "Account",
    shared: true,
    href: (id) => `/admin/settings/users/${id}`,
    describe: (_, r) => ({
      Name: s(r.name), Username: s(r.username), Role: r.role === "admin" ? "Main Admin" : "Staff",
      Business: r.business === "both" ? "Both businesses" : bizShort[r.business as Biz], Status: n(r.active) ? "Active" : "Not active",
      Permissions: r.role === "admin" ? ["Everything"] : permissions.filter((p) => (JSON.parse(s(r.permissions)) as string[]).includes(p.key)).map((p) => p.label),
    }),
  },
  // These have no row of their own to describe; their operations write the log entry.
  settings: { table: "", label: "Settings", href: () => "/admin/settings/business", describe: () => ({}) },
  backup: { table: "", label: "Backup", href: () => "/admin/settings/backups", describe: () => ({}) },
  approval: { table: "", label: "Request", href: () => "/admin/approvals", describe: () => ({}) },
} satisfies Record<string, Definition>;

export type RecordType = keyof typeof definitions;
export const records: Record<RecordType, Definition> = definitions;
export const isRecordType = (v: unknown): v is RecordType => typeof v === "string" && v in definitions;
export const removableTypes = (Object.keys(records) as RecordType[]).filter((type) => records[type].removable);

/** Reads a record as it is now. Refuses one that belongs to the other business. */
export async function snapshot(tx: Transaction, type: RecordType, id: number, biz: Biz): Promise<Snapshot | null> {
  const definition = records[type];
  if (!definition.table) return null;
  const { rows } = await tx.execute({ sql: `SELECT * FROM ${definition.table} WHERE id = ?`, args: [id] });
  const row = rows[0];
  if (!row || (!definition.shared && row.business !== biz && row.business !== "both")) throw new Problem("This record wasn't found in this business.");
  return { ...(await definition.describe(tx, row)), ...(row.deleted_at ? { Deleted: "Yes" } : {}) };
}
