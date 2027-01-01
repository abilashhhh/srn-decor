import "server-only";
import { z } from "zod";
import { insert, num, one, op, softDelete, str, undelete, update, type Ctx, type Op } from "@/lib/admin/core";
import { Problem } from "@/lib/admin/i18n";
import { billTotals } from "@/lib/admin/money";
import { snapshot } from "@/lib/admin/records";
import { customerFields, customerFor } from "@/lib/admin/ops/customers";
import { amount, date, id, method, optionalId, paid, pastDate, rows, text } from "@/lib/admin/ops/fields";

/*
 * Bills and the money received for them.
 *
 * A payment belongs to a customer. It covers the bill it was made for first;
 * anything left over (or paid in advance) covers that customer's other bills,
 * oldest first. settle() works this out again after every change, so a bill's
 * "paid" figure always agrees with the payments on record.
 */

export async function settle(ctx: Ctx, customerId: number) {
  const [bills, payments] = await ctx.tx.batch([
    { sql: "SELECT id, total, paid FROM invoices WHERE customer_id = ? AND status = 'active' AND deleted_at IS NULL ORDER BY date, number", args: [customerId] },
    { sql: "SELECT invoice_id, amount FROM payments WHERE customer_id = ? AND deleted_at IS NULL ORDER BY date, id", args: [customerId] },
  ]);
  const owed = new Map(bills.rows.map((b) => [num(b.id), num(b.total)]));
  const pay = (billId: number, sum: number) => {
    const used = Math.min(sum, owed.get(billId) ?? 0);
    if (used) owed.set(billId, owed.get(billId)! - used);
    return sum - used;
  };
  let spare = 0;
  for (const p of payments.rows) spare += p.invoice_id == null ? num(p.amount) : pay(num(p.invoice_id), num(p.amount));
  for (const billId of owed.keys()) spare = pay(billId, spare);

  const changed = bills.rows.filter((b) => num(b.paid) !== num(b.total) - owed.get(num(b.id))!);
  if (changed.length) {
    await ctx.tx.batch(changed.map((b) => ({ sql: "UPDATE invoices SET paid = ? WHERE id = ?", args: [num(b.total) - owed.get(num(b.id))!, num(b.id)] })));
  }
}

const fields = {
  ...customerFields,
  date,
  bookingId: optionalId,
  orderId: optionalId,
  discount: amount,
  extra: amount,
  extraLabel: text(60),
  taxRate: z.any().optional().transform((v) => v || 0).pipe(z.coerce.number({ error: "Check this field" }).min(0, "Check this field").max(50, "Check this field")),
  notes: text(1000),
  lines: rows(
    z.object({
      itemId: z.number().int().positive().nullable(),
      description: z.string().trim().min(1, "Every line needs a description").max(200),
      qty: z.number("Enter how many").positive("Enter how many").max(10_000_000),
      unit: z.string().max(20).default(""),
      rate: amount,
    }),
    "Add at least one line",
  ),
};

type Input = {
  customerId: number | null; clientName: string; clientPhone: string; date: string; discount: number; extra: number; extraLabel: string; taxRate: number; notes: string;
  bookingId: number | null; orderId: number | null;
  lines: { itemId: number | null; description: string; qty: number; unit: string; rate: number }[];
};

async function bill(ctx: Ctx, v: Input) {
  const customerId = await customerFor(ctx, { customerId: v.customerId, name: v.clientName, phone: v.clientPhone });
  if (!customerId) throw new Problem("Choose or type a customer", undefined, "clientName");
  const sums = billTotals(v.lines, v);
  if (sums.taxable < 0) throw new Problem("The discount is more than the bill", undefined, "discount");
  return {
    customerId,
    sums,
    columns: {
      customer_id: customerId, date: v.date, subtotal: sums.subtotal, discount: v.discount, extra: v.extra, extra_label: v.extraLabel,
      tax_rate: v.taxRate, tax: sums.tax, total: sums.total, notes: v.notes,
    },
  };
}

const saveLines = (ctx: Ctx, invoiceId: number, v: Input, amounts: number[]) =>
  ctx.tx.batch(
    v.lines.map((l, i) => ({
      sql: "INSERT INTO invoice_items (invoice_id, item_id, description, qty, unit, rate, amount) VALUES (?, ?, ?, ?, ?, ?, ?)",
      args: [invoiceId, l.itemId, l.description, l.qty, l.unit, l.rate, amounts[i]],
    })),
  );

/** A bill made for a booking or order must point at one from this business. */
async function checkSource(ctx: Ctx, v: Input) {
  for (const [table, sourceId] of [["bookings", v.bookingId], ["orders", v.orderId]] as const) {
    if (sourceId && !(await one(ctx.tx, `SELECT 1 FROM ${table} WHERE id = ? AND business = ?`, sourceId, ctx.biz))) {
      throw new Problem("This record wasn't found in this business.");
    }
  }
}

async function current(ctx: Ctx, invoiceId: number) {
  const row = await one(ctx.tx, "SELECT * FROM invoices WHERE id = ? AND deleted_at IS NULL", invoiceId);
  if (!row) throw new Problem("This bill was deleted.");
  return { status: str(row.status), customerId: num(row.customer_id) };
}

export const billingOps: Record<string, Op> = {
  "invoice.create": op({
    record: "invoice",
    need: "billing.create",
    schema: z.object({ ...fields, paidNow: amount, method: method.default("cash") }),
    async run(ctx, v) {
      await checkSource(ctx, v);
      const { customerId, sums, columns } = await bill(ctx, v);
      // Worked out inside the write, so two bills can't get the same number.
      const last = await one(ctx.tx, "SELECT MAX(number) AS n FROM invoices WHERE business = ?", ctx.biz);
      const invoiceId = await insert(ctx.tx, "invoices", {
        business: ctx.biz, number: num(last?.n) + 1, booking_id: v.bookingId, order_id: v.orderId, created_by: ctx.user.name, ...columns,
      });
      await saveLines(ctx, invoiceId, v, sums.amounts);
      if (v.paidNow > 0) {
        if (!ctx.can("payments")) throw new Problem("You don't have permission to do that.");
        const paymentId = await insert(ctx.tx, "payments", {
          business: ctx.biz, customer_id: customerId, invoice_id: invoiceId, date: v.date, amount: v.paidNow, method: v.method, created_by: ctx.user.name,
        });
        await ctx.log("payment.create", "payment", paymentId, null, await snapshot(ctx.tx, "payment", paymentId, ctx.biz));
      }
      await settle(ctx, customerId);
      return { id: invoiceId, message: "Bill saved.", href: `/admin/bills/${invoiceId}` };
    },
  }),

  "invoice.update": op({
    record: "invoice",
    need: "billing.change",
    approval: true,
    reason: true,
    overwrites: true,
    schema: z.object({ id, ...fields }),
    async run(ctx, v) {
      const before = await current(ctx, v.id);
      if (before.status !== "active") throw new Problem("A cancelled bill can't be changed.");
      const { customerId, sums, columns } = await bill(ctx, v);
      await update(ctx.tx, "invoices", v.id, columns);
      await ctx.tx.execute({ sql: "DELETE FROM invoice_items WHERE invoice_id = ?", args: [v.id] });
      await saveLines(ctx, v.id, v, sums.amounts);
      if (customerId !== before.customerId) {
        // Money already received for this bill stays with the person who paid it.
        await ctx.tx.execute({ sql: "UPDATE payments SET invoice_id = NULL WHERE invoice_id = ? AND customer_id = ?", args: [v.id, before.customerId] });
        await ctx.tx.execute({ sql: "UPDATE invoices SET paid = 0 WHERE id = ?", args: [v.id] });
        await settle(ctx, before.customerId);
      }
      await settle(ctx, customerId);
      return { message: "Saved.", href: `/admin/bills/${v.id}` };
    },
  }),

  "invoice.cancel": op({
    record: "invoice",
    need: "billing.change",
    approval: true,
    reason: true,
    notify: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      const { customerId, status } = await current(ctx, v.id);
      if (status !== "active") throw new Problem("This bill is already cancelled.");
      await update(ctx.tx, "invoices", v.id, { status: "cancelled", paid: 0 });
      await settle(ctx, customerId);
      return { message: "Bill cancelled." };
    },
  }),

  "invoice.delete": op({
    record: "invoice",
    need: "billing.change",
    approval: true,
    reason: true,
    notify: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      const { customerId } = await current(ctx, v.id);
      await softDelete(ctx, "invoices", v.id);
      await ctx.tx.execute({ sql: "UPDATE invoices SET paid = 0 WHERE id = ?", args: [v.id] });
      await settle(ctx, customerId);
      return { message: "Deleted.", href: "/admin/bills" };
    },
  }),

  "invoice.restore": op({
    record: "invoice",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "invoices", v.id);
      await settle(ctx, (await current(ctx, v.id)).customerId);
      return { message: "Restored." };
    },
  }),

  "invoice.shared": op({
    record: "invoice",
    need: "billing.create",
    schema: z.object({ id }),
    async run(ctx, v) {
      await current(ctx, v.id);
      await ctx.tx.execute({ sql: "UPDATE invoices SET shared_at = datetime('now'), shared_by = ? WHERE id = ?", args: [ctx.user.name, v.id] });
      return {};
    },
  }),

  "payment.create": op({
    record: "payment",
    need: "payments",
    schema: z.object({ customerId: id, invoiceId: optionalId, amount: paid, date: pastDate, method, note: text(200) }),
    async run(ctx, v) {
      const customer = await one(ctx.tx, "SELECT 1 FROM customers WHERE id = ? AND business = ? AND deleted_at IS NULL", v.customerId, ctx.biz);
      if (!customer) throw new Problem("Choose or type a customer");
      if (v.invoiceId && (await current(ctx, v.invoiceId)).customerId !== v.customerId) throw new Problem("This record wasn't found in this business.");
      const paymentId = await insert(ctx.tx, "payments", {
        business: ctx.biz, customer_id: v.customerId, invoice_id: v.invoiceId, amount: v.amount, date: v.date, method: v.method, note: v.note, created_by: ctx.user.name,
      });
      await settle(ctx, v.customerId);
      return { id: paymentId, message: "Payment recorded." };
    },
  }),

  "payment.delete": op({
    record: "payment",
    need: "payments",
    approval: true,
    reason: true,
    notify: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      const row = await one(ctx.tx, "SELECT customer_id FROM payments WHERE id = ?", v.id);
      await softDelete(ctx, "payments", v.id);
      await settle(ctx, num(row?.customer_id));
      return { message: "Deleted." };
    },
  }),

  "payment.restore": op({
    record: "payment",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "payments", v.id);
      const row = await one(ctx.tx, "SELECT customer_id FROM payments WHERE id = ?", v.id);
      await settle(ctx, num(row?.customer_id));
      return { message: "Restored." };
    },
  }),
};
