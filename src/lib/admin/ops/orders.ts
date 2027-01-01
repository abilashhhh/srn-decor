import "server-only";
import { z } from "zod";
import { insert, num, one, op, softDelete, str, undelete, update, type Ctx, type Op } from "@/lib/admin/core";
import { Problem } from "@/lib/admin/i18n";
import { merge } from "@/lib/admin/ops/bookings";
import { customerFields, customerFor } from "@/lib/admin/ops/customers";
import { amount, date, id, pastDate, rows, text } from "@/lib/admin/ops/fields";
import { liveItem, move } from "@/lib/admin/ops/inventory";

/*
 * Scaffoldings: each order follows its pieces. Stock goes out and comes back
 * in as many trips as it takes, each trip has a numbered receipt, and at any
 * moment  sent − returned − missing  is what the customer still has.
 */

const line = z.object({
  itemId: z.number().int().positive(),
  qty: z.number().int().positive(),
  rate: amount,
});

const fields = {
  ...customerFields,
  site: text(160),
  start: date,
  due: date,
  notes: text(1500),
  items: rows(line, "Add at least one item").transform(merge),
};
const inOrder = { check: (o: { start: string; due: string }) => o.due >= o.start, error: { path: ["due"], message: "The return date is before the start date" } };

type OrderLine = { itemId: number; qty: number; sent: number; returned: number; missing: number };

async function current(ctx: Ctx, orderId: number) {
  const row = await one(ctx.tx, "SELECT * FROM orders WHERE id = ? AND business = ? AND deleted_at IS NULL", orderId, ctx.biz);
  if (!row) throw new Problem("This order was deleted.");
  const { rows: items } = await ctx.tx.execute({ sql: "SELECT * FROM order_items WHERE order_id = ?", args: [orderId] });
  return {
    status: str(row.status),
    site: str(row.site),
    items: items.map((r): OrderLine => ({ itemId: num(r.item_id), qty: num(r.qty), sent: num(r.sent), returned: num(r.returned), missing: num(r.missing) })),
  };
}

/** Works out the order's status from its pieces. */
async function settleStatus(ctx: Ctx, orderId: number) {
  const row = await one(
    ctx.tx,
    "SELECT SUM(sent) AS sent, SUM(qty - sent) AS waiting, SUM(sent - returned - missing) AS held FROM order_items WHERE order_id = ?",
    orderId,
  );
  const status = num(row?.held) > 0 ? "out" : num(row?.waiting) > 0 || num(row?.sent) === 0 ? "pending" : "returned";
  await update(ctx.tx, "orders", orderId, { status });
}

async function receipt(ctx: Ctx, kind: "dispatch" | "return", orderId: number, v: { date: string; vehicle: string; note: string }) {
  const last = await one(ctx.tx, "SELECT MAX(number) AS n FROM receipts WHERE business = ?", ctx.biz);
  return insert(ctx.tx, "receipts", {
    business: ctx.biz, number: num(last?.n) + 1, kind, order_id: orderId, date: v.date, vehicle: v.vehicle, note: v.note, created_by: ctx.user.name,
  });
}

const trip = { id, date: pastDate, vehicle: text(60), note: text(300) };

export const orderOps: Record<string, Op> = {
  "order.create": op({
    record: "order",
    need: "bookings.create",
    notify: true,
    schema: z.object(fields).refine(inOrder.check, inOrder.error),
    async run(ctx, v) {
      if (ctx.biz !== "scaff") throw new Problem("This record wasn't found in this business.");
      const customerId = await customerFor(ctx, { customerId: v.customerId, name: v.clientName, phone: v.clientPhone });
      if (!customerId) throw new Problem("Choose or type a customer", undefined, "clientName");
      const orderId = await insert(ctx.tx, "orders", {
        business: ctx.biz, customer_id: customerId, site: v.site, start_date: v.start, due_date: v.due, notes: v.notes, created_by: ctx.user.name,
      });
      for (const l of v.items) {
        const item = await liveItem(ctx, l.itemId);
        if (l.qty > item.total) throw new Problem("{name}: you own only {n} {unit}.", { name: item.name, n: item.total, unit: item.unit }, "items");
        await insert(ctx.tx, "order_items", { order_id: orderId, item_id: l.itemId, qty: l.qty, rate: l.rate });
      }
      return { id: orderId, message: "Order created.", href: `/admin/orders/${orderId}` };
    },
  }),

  "order.update": op({
    record: "order",
    need: "bookings.change",
    approval: true,
    overwrites: true,
    schema: z.object({ id, ...fields }).refine(inOrder.check, inOrder.error),
    async run(ctx, v) {
      const order = await current(ctx, v.id);
      if (order.status === "cancelled") throw new Problem("This order was cancelled.");
      const customerId = await customerFor(ctx, { customerId: v.customerId, name: v.clientName, phone: v.clientPhone });
      if (!customerId) throw new Problem("Choose or type a customer", undefined, "clientName");
      await update(ctx.tx, "orders", v.id, { customer_id: customerId, site: v.site, start_date: v.start, due_date: v.due, notes: v.notes });

      for (const old of order.items) {
        const now = v.items.find((l) => l.itemId === old.itemId);
        if (!now && old.sent === 0) {
          await ctx.tx.execute({ sql: "DELETE FROM order_items WHERE order_id = ? AND item_id = ?", args: [v.id, old.itemId] });
        } else if (!now || now.qty < old.sent) {
          const item = await liveItem(ctx, old.itemId);
          throw new Problem("{name}: {n} {unit} have already been sent, so the quantity can't be lower.", { name: item.name, n: old.sent, unit: item.unit }, "items");
        }
        // The equipment is now somewhere else, with the same customer.
        const held = old.sent - old.returned - old.missing;
        if (held > 0 && order.site !== v.site) await move(ctx, old.itemId, "moved", 0, { orderId: v.id, note: `${held}: ${order.site || "—"} → ${v.site || "—"}` });
      }
      for (const l of v.items) {
        const item = await liveItem(ctx, l.itemId);
        if (l.qty > item.total && !order.items.some((o) => o.itemId === l.itemId && o.qty === l.qty)) {
          throw new Problem("{name}: you own only {n} {unit}.", { name: item.name, n: item.total, unit: item.unit }, "items");
        }
        await ctx.tx.execute({
          sql: `INSERT INTO order_items (order_id, item_id, qty, rate) VALUES (?, ?, ?, ?)
                ON CONFLICT (order_id, item_id) DO UPDATE SET qty = excluded.qty, rate = excluded.rate`,
          args: [v.id, l.itemId, l.qty, l.rate],
        });
      }
      await settleStatus(ctx, v.id);
      return { message: "Saved.", href: `/admin/orders/${v.id}` };
    },
  }),

  "order.dispatch": op({
    record: "order",
    need: "bookings.status",
    schema: z.object({ ...trip, lines: rows(z.object({ itemId: z.number().int(), qty: z.number().int().min(0) }), "Enter how many") }),
    async run(ctx, v) {
      const order = await current(ctx, v.id);
      if (order.status === "cancelled") throw new Problem("This order was cancelled.");
      const sending = merge(v.lines.filter((l) => l.qty > 0));
      if (!sending.length) throw new Problem("Enter how many");
      const receiptId = await receipt(ctx, "dispatch", v.id, v);
      for (const l of sending) {
        const item = await liveItem(ctx, l.itemId);
        const ordered = order.items.find((o) => o.itemId === l.itemId);
        const waiting = ordered ? ordered.qty - ordered.sent : 0;
        if (l.qty > waiting) throw new Problem("{name}: only {n} {unit} are left to send on this order.", { name: item.name, n: waiting, unit: item.unit });
        const free = item.total - item.repair - item.damaged - item.withCustomers;
        if (l.qty > free) throw new Problem("{name}: only {n} {unit} are available.", { name: item.name, n: Math.max(0, free), unit: item.unit });
        await ctx.tx.execute({ sql: "UPDATE order_items SET sent = sent + ? WHERE order_id = ? AND item_id = ?", args: [l.qty, v.id, l.itemId] });
        await insert(ctx.tx, "receipt_items", { receipt_id: receiptId, item_id: l.itemId, qty: l.qty });
        await move(ctx, l.itemId, "dispatch", -l.qty, { orderId: v.id, receiptId });
      }
      await settleStatus(ctx, v.id);
      return { message: "Sent out. The receipt is ready." };
    },
  }),

  "order.return": op({
    record: "order",
    need: "bookings.status",
    schema: z.object({
      ...trip,
      lines: rows(
        z.object({ itemId: z.number().int(), returned: z.number().int().min(0), damaged: z.number().int().min(0), missing: z.number().int().min(0) }),
        "Enter how many",
      ),
    }),
    async run(ctx, v) {
      const order = await current(ctx, v.id);
      const coming = v.lines.filter((l) => l.returned > 0 || l.missing > 0 || l.damaged > 0);
      if (!coming.length) throw new Problem("Enter how many");
      const receiptId = await receipt(ctx, "return", v.id, v);
      for (const l of coming) {
        const item = await liveItem(ctx, l.itemId);
        const sent = order.items.find((o) => o.itemId === l.itemId);
        const held = sent ? sent.sent - sent.returned - sent.missing : 0;
        if (l.returned + l.missing > held) throw new Problem("{name}: the customer has only {n} {unit}.", { name: item.name, n: held, unit: item.unit });
        if (l.damaged > l.returned) throw new Problem("Damaged pieces can't be more than those returned.");
        await ctx.tx.execute({
          sql: "UPDATE order_items SET returned = returned + ?, damaged = damaged + ?, missing = missing + ? WHERE order_id = ? AND item_id = ?",
          args: [l.returned, l.damaged, l.missing, v.id, l.itemId],
        });
        await ctx.tx.execute({
          sql: "UPDATE items SET total_qty = total_qty - ?, damaged_qty = damaged_qty + ?, updated_at = datetime('now') WHERE id = ?",
          args: [l.missing, l.damaged, l.itemId],
        });
        await insert(ctx.tx, "receipt_items", { receipt_id: receiptId, item_id: l.itemId, qty: l.returned, damaged: l.damaged, missing: l.missing });
        const link = { orderId: v.id, receiptId };
        if (l.returned) await move(ctx, l.itemId, "return", l.returned, link);
        if (l.damaged) await move(ctx, l.itemId, "returned-damaged", l.damaged, link);
        if (l.missing) await move(ctx, l.itemId, "missing", -l.missing, link);
      }
      await settleStatus(ctx, v.id);
      return { message: "Stock is back in.", stock: coming.map((l) => l.itemId) };
    },
  }),

  "order.cancel": op({
    record: "order",
    need: "bookings.change",
    approval: true,
    reason: true,
    notify: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      const order = await current(ctx, v.id);
      if (order.items.some((i) => i.sent > 0)) throw new Problem("Equipment has already gone out on this order. Take it back instead.");
      await update(ctx.tx, "orders", v.id, { status: "cancelled" });
      return { message: "Order cancelled." };
    },
  }),

  "order.delete": op({
    record: "order",
    need: "bookings.change",
    approval: true,
    reason: true,
    notify: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      const order = await current(ctx, v.id);
      if (order.items.some((i) => i.sent - i.returned - i.missing > 0)) throw new Problem("Stock is still out for this. Take it back first.");
      await softDelete(ctx, "orders", v.id);
      return { message: "Deleted.", href: "/admin/orders" };
    },
  }),

  "order.restore": op({
    record: "order",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "orders", v.id);
      return { message: "Restored." };
    },
  }),
};
