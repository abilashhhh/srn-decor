import "server-only";
import { z } from "zod";
import { insert, num, one, op, softDelete, str, undelete, update, type Ctx, type Op } from "@/lib/admin/core";
import { Problem } from "@/lib/admin/i18n";
import { bookedSql } from "@/lib/admin/inventory";
import { customerFields, customerFor } from "@/lib/admin/ops/customers";
import { date, id, optionalId, required, rows, text } from "@/lib/admin/ops/fields";
import { move } from "@/lib/admin/ops/inventory";

/* Decorations: stock is reserved by date, sent out on the day, and counted back in. */

type Line = { itemId: number; qty: number };

/** Adds up repeated rows of the same item. */
export function merge<L extends Line>(lines: L[]) {
  const byItem = new Map<number, L>();
  for (const line of lines) {
    const earlier = byItem.get(line.itemId);
    byItem.set(line.itemId, earlier ? { ...line, qty: earlier.qty + line.qty } : line);
  }
  return [...byItem.values()];
}

/** Stops the change if any item isn't free on the dates. Runs inside the write, so nothing can be booked twice. */
async function mustBeFree(ctx: Ctx, v: { start: string; end: string; items: Line[] }, excludeBooking: number) {
  for (const line of v.items) {
    const { rows: found } = await ctx.tx.execute({
      sql: `SELECT i.name, i.unit, i.archived, i.deleted_at, i.total_qty - i.repair_qty - i.damaged_qty - ${bookedSql} AS available
            FROM items i WHERE i.id = :id AND i.business = :biz`,
      args: { id: line.itemId, biz: ctx.biz, start: v.start, end: v.end, exclude: excludeBooking },
    });
    const item = found[0];
    if (!item || item.deleted_at || num(item.archived)) throw new Problem("This item isn't in the stock list any more.");
    const available = Math.max(0, num(item.available));
    if (line.qty > available) {
      throw new Problem("{name}: only {n} {unit} free on these dates (you asked for {asked}).", { name: str(item.name), n: available, unit: str(item.unit), asked: line.qty }, "items");
    }
  }
}

const fields = {
  title: required("Name the event"),
  ...customerFields,
  venue: text(160),
  start: date,
  end: date,
  notes: text(1500),
  enquiryId: optionalId,
  items: rows(z.object({ itemId: z.number().int().positive(), qty: z.number().int().positive() }), "Add at least one item").transform(merge),
};
const inOrder = { check: (b: { start: string; end: string }) => b.end >= b.start, error: { path: ["end"], message: "The end date is before the start date" } };

type Input = { title: string; customerId: number | null; clientName: string; clientPhone: string; venue: string; start: string; end: string; notes: string; items: Line[] };

async function columns(ctx: Ctx, v: Input) {
  return {
    title: v.title, client_name: v.clientName, client_phone: v.clientPhone, venue: v.venue, start_date: v.start, end_date: v.end, notes: v.notes,
    customer_id: await customerFor(ctx, { customerId: v.customerId, name: v.clientName, phone: v.clientPhone }),
  };
}

const saveLines = (ctx: Ctx, bookingId: number, items: Line[]) =>
  ctx.tx.batch(items.map((l) => ({ sql: "INSERT INTO booking_items (booking_id, item_id, qty) VALUES (?, ?, ?)", args: [bookingId, l.itemId, l.qty] })));

async function current(ctx: Ctx, bookingId: number) {
  const row = await one(ctx.tx, "SELECT * FROM bookings WHERE id = ? AND deleted_at IS NULL", bookingId);
  if (!row) throw new Problem("This booking was deleted.");
  const { rows: items } = await ctx.tx.execute({ sql: "SELECT item_id, qty FROM booking_items WHERE booking_id = ?", args: [bookingId] });
  return { status: str(row.status), start: str(row.start_date), end: str(row.end_date), items: items.map((r) => ({ itemId: num(r.item_id), qty: num(r.qty) })) };
}

export const bookingOps: Record<string, Op> = {
  "booking.create": op({
    record: "booking",
    need: "bookings.create",
    notify: true,
    schema: z.object(fields).refine(inOrder.check, inOrder.error),
    async run(ctx, v) {
      await mustBeFree(ctx, v, 0);
      const bookingId = await insert(ctx.tx, "bookings", { business: ctx.biz, ...(await columns(ctx, v)), enquiry_id: v.enquiryId, created_by: ctx.user.name });
      await saveLines(ctx, bookingId, v.items);
      if (v.enquiryId) await ctx.tx.execute({ sql: "UPDATE enquiries SET status = 'booked' WHERE id = ? AND business = ?", args: [v.enquiryId, ctx.biz] });
      return { id: bookingId, message: "Stock reserved.", href: `/admin/bookings/${bookingId}` };
    },
  }),

  "booking.update": op({
    record: "booking",
    need: "bookings.change",
    approval: true,
    overwrites: true,
    schema: z.object({ id, ...fields }).refine(inOrder.check, inOrder.error),
    async run(ctx, v) {
      if ((await current(ctx, v.id)).status !== "reserved") throw new Problem("Only reserved bookings can be edited.");
      await mustBeFree(ctx, v, v.id);
      await update(ctx.tx, "bookings", v.id, await columns(ctx, v));
      await ctx.tx.execute({ sql: "DELETE FROM booking_items WHERE booking_id = ?", args: [v.id] });
      await saveLines(ctx, v.id, v.items);
      return { message: "Saved.", href: `/admin/bookings/${v.id}` };
    },
  }),

  "booking.dispatch": op({
    record: "booking",
    need: "bookings.status",
    schema: z.object({ id }),
    async run(ctx, v) {
      const booking = await current(ctx, v.id);
      if (booking.status !== "reserved") throw new Problem("Only reserved bookings can be sent out.");
      // Stock could have gone for repair since the booking was made.
      await mustBeFree(ctx, booking, v.id);
      await ctx.tx.execute({ sql: "UPDATE bookings SET status = 'out', dispatched_at = datetime('now'), updated_at = datetime('now') WHERE id = ?", args: [v.id] });
      for (const line of booking.items) await move(ctx, line.itemId, "dispatch", -line.qty, { bookingId: v.id });
      return { message: "Marked as sent out." };
    },
  }),

  // Damaged pieces go to repair; pieces that didn't come back leave the stock.
  "booking.return": op({
    record: "booking",
    need: "bookings.status",
    schema: z.object({
      id,
      lines: rows(z.object({ itemId: z.number().int(), returned: z.number().int().min(0), damaged: z.number().int().min(0) }), "Enter a whole number"),
    }),
    async run(ctx, v) {
      const booking = await current(ctx, v.id);
      if (booking.status !== "out") throw new Problem("Only stock that was sent out can be returned.");
      for (const { itemId, qty } of booking.items) {
        const entry = v.lines.find((l) => l.itemId === itemId) ?? { returned: qty, damaged: 0 };
        if (entry.returned > qty) throw new Problem("More came back than was sent. Please check the count.");
        if (entry.damaged > entry.returned) throw new Problem("Damaged pieces can't be more than those returned.");
        const missing = qty - entry.returned;
        await ctx.tx.execute({
          sql: "UPDATE booking_items SET returned_qty = ?, damaged_qty = ? WHERE booking_id = ? AND item_id = ?",
          args: [entry.returned, entry.damaged, v.id, itemId],
        });
        await ctx.tx.execute({
          sql: "UPDATE items SET total_qty = MAX(0, total_qty - ?), repair_qty = repair_qty + ?, updated_at = datetime('now') WHERE id = ?",
          args: [missing, entry.damaged, itemId],
        });
        await move(ctx, itemId, "return", entry.returned, { bookingId: v.id });
        if (entry.damaged) await move(ctx, itemId, "returned-damaged", entry.damaged, { bookingId: v.id });
        if (missing) await move(ctx, itemId, "missing", -missing, { bookingId: v.id });
      }
      await ctx.tx.execute({ sql: "UPDATE bookings SET status = 'returned', returned_at = datetime('now'), updated_at = datetime('now') WHERE id = ?", args: [v.id] });
      return { message: "Stock is back in.", stock: booking.items.map((l) => l.itemId) };
    },
  }),

  "booking.cancel": op({
    record: "booking",
    need: "bookings.change",
    approval: true,
    reason: true,
    notify: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      if ((await current(ctx, v.id)).status !== "reserved") throw new Problem("Only reserved bookings can be cancelled.");
      await update(ctx.tx, "bookings", v.id, { status: "cancelled" });
      return { message: "Booking cancelled." };
    },
  }),

  "booking.delete": op({
    record: "booking",
    need: "bookings.change",
    approval: true,
    reason: true,
    notify: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      if ((await current(ctx, v.id)).status === "out") throw new Problem("Stock is still out for this. Take it back first.");
      await softDelete(ctx, "bookings", v.id);
      return { message: "Deleted.", href: "/admin/bookings" };
    },
  }),

  "booking.restore": op({
    record: "booking",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "bookings", v.id);
      const booking = await current(ctx, v.id);
      if (booking.status === "reserved") await mustBeFree(ctx, booking, v.id);
      return { message: "Restored." };
    },
  }),
};
