import "server-only";
import { z } from "zod";
import { insert, num, one, op, softDelete, str, undelete, update, type Ctx, type Op } from "@/lib/admin/core";
import { Problem } from "@/lib/admin/i18n";
import { snapshot } from "@/lib/admin/records";
import { id, required, text } from "@/lib/admin/ops/fields";

const digits = (phone: string) => phone.replace(/\D/g, "").slice(-10);

/**
 * The customer a booking, order or bill is for: the one chosen, or the one
 * with this phone number or name, or a new one.
 */
export async function customerFor(ctx: Ctx, v: { customerId: number | null; name: string; phone: string }) {
  if (v.customerId) {
    const row = await one(ctx.tx, "SELECT * FROM customers WHERE id = ? AND business = ? AND deleted_at IS NULL", v.customerId, ctx.biz);
    // The name may have been typed over after choosing someone.
    if (row && (!v.name || str(row.name) === v.name)) return num(row.id);
  }
  if (!v.name) return null;
  const phone = digits(v.phone);
  const { rows } = await ctx.tx.execute({
    sql: "SELECT id, name, phone FROM customers WHERE business = ? AND deleted_at IS NULL",
    args: [ctx.biz],
  });
  const sameName = (r: (typeof rows)[number]) => str(r.name).toLowerCase() === v.name.toLowerCase();
  const match = rows.find((r) => phone.length === 10 && digits(str(r.phone)) === phone) ?? rows.find((r) => sameName(r) && (!phone || !str(r.phone)));
  if (match) {
    if (phone && !str(match.phone)) await update(ctx.tx, "customers", num(match.id), { phone: v.phone });
    return num(match.id);
  }
  const customerId = await insert(ctx.tx, "customers", { business: ctx.biz, name: v.name, phone: v.phone });
  await ctx.log("customer.create", "customer", customerId, null, await snapshot(ctx.tx, "customer", customerId, ctx.biz));
  return customerId;
}

/** Form fields for choosing or typing a customer. */
export const customerFields = { customerId: z.preprocess((v) => (v ? v : null), id.nullable()), clientName: text(80), clientPhone: text(30) };

const fields = { name: required("Enter a name", 80), nameMl: text(80), aliases: text(200), phone: text(30), address: text(300), notes: text(1000) };
const columns = (v: { name: string; nameMl: string; aliases: string; phone: string; address: string; notes: string }) => ({
  name: v.name, name_ml: v.nameMl, aliases: v.aliases, phone: v.phone, address: v.address, notes: v.notes,
});

const enquiryFields = {
  name: required("Enter a name", 80), phone: text(30), eventType: text(80), eventDate: text(10), location: text(160), message: text(1500),
};

export const customerOps: Record<string, Op> = {
  "customer.create": op({
    record: "customer",
    need: "bookings.create",
    schema: z.object(fields),
    async run(ctx, v) {
      const phone = digits(v.phone);
      if (phone.length === 10) {
        const { rows } = await ctx.tx.execute({ sql: "SELECT name, phone FROM customers WHERE business = ? AND deleted_at IS NULL", args: [ctx.biz] });
        const taken = rows.find((r) => digits(str(r.phone)) === phone);
        if (taken) throw new Problem("{name} already has this phone number.", { name: str(taken.name) }, "phone");
      }
      const customerId = await insert(ctx.tx, "customers", { business: ctx.biz, ...columns(v) });
      return { id: customerId, message: "Customer added.", href: `/admin/customers/${customerId}` };
    },
  }),

  "customer.update": op({
    record: "customer",
    need: "bookings.change",
    approval: true,
    overwrites: true,
    schema: z.object({ id, ...fields }),
    async run(ctx, v) {
      await update(ctx.tx, "customers", v.id, columns(v));
      return { message: "Saved." };
    },
  }),

  "customer.delete": op({
    record: "customer",
    need: "admin",
    reason: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      const row = await one(
        ctx.tx,
        `SELECT (SELECT COUNT(*) FROM bookings WHERE customer_id = ? AND status IN ('reserved', 'out') AND deleted_at IS NULL)
              + (SELECT COUNT(*) FROM orders WHERE customer_id = ? AND status IN ('pending', 'out') AND deleted_at IS NULL) AS busy,
           (SELECT COALESCE(SUM(total), 0) FROM invoices WHERE customer_id = ? AND status = 'active' AND deleted_at IS NULL)
              - (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE customer_id = ? AND deleted_at IS NULL) AS balance`,
        v.id, v.id, v.id, v.id,
      );
      if (num(row?.busy)) throw new Problem("This customer has an active booking or order.");
      if (num(row?.balance)) throw new Problem("This customer's account isn't settled yet.");
      await softDelete(ctx, "customers", v.id);
      return { message: "Deleted.", href: "/admin/customers" };
    },
  }),

  "customer.restore": op({
    record: "customer",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "customers", v.id);
      return { message: "Restored." };
    },
  }),

  "enquiry.create": op({
    record: "enquiry",
    need: "enquiries",
    schema: z.object(enquiryFields),
    async run(ctx, v) {
      if (digits(v.phone).length < 10) throw new Problem("Enter a phone number", undefined, "phone");
      const enquiryId = await insert(ctx.tx, "enquiries", {
        business: ctx.biz, name: v.name, phone: v.phone, event_type: v.eventType, event_date: v.eventDate, location: v.location, message: v.message, locale: ctx.user.lang,
      });
      return { id: enquiryId, message: "Enquiry added.", href: `/admin/enquiries#enquiry-${enquiryId}` };
    },
  }),

  "enquiry.update": op({
    record: "enquiry",
    need: "enquiries",
    schema: z.object({ id, status: z.enum(["new", "contacted", "booked", "closed"]), notes: text(2000) }),
    async run(ctx, v) {
      await ctx.tx.execute({ sql: "UPDATE enquiries SET status = ?, notes = ? WHERE id = ?", args: [v.status, v.notes, v.id] });
      return { message: "Saved." };
    },
  }),

  "enquiry.delete": op({
    record: "enquiry",
    need: "enquiries",
    approval: true,
    reason: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      await softDelete(ctx, "enquiries", v.id);
      return { message: "Deleted." };
    },
  }),

  "enquiry.restore": op({
    record: "enquiry",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "enquiries", v.id);
      return { message: "Restored." };
    },
  }),
};
