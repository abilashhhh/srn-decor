import "server-only";
import type { Transaction } from "@libsql/client";
import { z } from "zod";
import { insert, num, one, op, softDelete, str, undelete, update, type Ctx, type Op } from "@/lib/admin/core";
import { Problem } from "@/lib/admin/i18n";
import { listOrderSql, readImport, withCustomersSql, type MovementKind } from "@/lib/admin/inventory";
import { isPhotoName, libraryPhoto } from "@/lib/admin/photos";
import { fetchSamplePhotos, loadSampleData, removeSampleData } from "@/lib/admin/sample-data";
import { amount, count, id, photo, required, text } from "@/lib/admin/ops/fields";

/** Notes a stock movement. Every change to a quantity must call this in the same transaction. */
export function move(
  ctx: Ctx,
  itemId: number,
  kind: MovementKind,
  qty: number,
  link: { note?: string; bookingId?: number; orderId?: number; receiptId?: number } = {},
) {
  return insert(ctx.tx, "stock_movements", {
    item_id: itemId, kind, qty, note: link.note ?? "", booking_id: link.bookingId ?? null, order_id: link.orderId ?? null,
    receipt_id: link.receiptId ?? null, user_name: ctx.user.name, created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
  });
}

/** An item that is in use (not deleted), from this business. */
export async function liveItem(ctx: Ctx, itemId: number) {
  const row = await one(ctx.tx, `SELECT i.*, ${withCustomersSql} AS with_customers FROM items i WHERE i.id = ? AND i.business = ? AND i.deleted_at IS NULL`, itemId, ctx.biz);
  if (!row) throw new Problem("This item isn't in the stock list any more.");
  return {
    id: num(row.id), name: str(row.name), unit: str(row.unit), total: num(row.total_qty), repair: num(row.repair_qty), damaged: num(row.damaged_qty),
    withCustomers: num(row.with_customers), archived: num(row.archived) === 1, location: str(row.location), rate: num(row.rate),
  };
}

/** Pieces of an item at events right now. */
async function atEvents(tx: Transaction, itemId: number) {
  const row = await one(tx, "SELECT COALESCE(SUM(bi.qty), 0) AS n FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id WHERE bi.item_id = ? AND b.status = 'out'", itemId);
  return num(row?.n);
}

async function refuseIfInUse(ctx: Ctx, itemId: number) {
  const row = await one(
    ctx.tx,
    `SELECT (SELECT COUNT(*) FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id WHERE bi.item_id = ? AND b.status IN ('reserved', 'out') AND b.deleted_at IS NULL)
          + (SELECT COUNT(*) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE oi.item_id = ? AND o.status IN ('pending', 'out') AND o.deleted_at IS NULL) AS n`,
    itemId, itemId,
  );
  if (num(row?.n)) throw new Problem("This item is on an active booking or order. Return or cancel it first.");
}

const fields = {
  name: required("Give the item a name"),
  nameMl: text(120),
  aliases: text(300),
  category: text(60).transform((v) => v || "General"),
  unit: text(20).transform((v) => v || "pcs"),
  minQty: count,
  rate: amount,
  location: text(80),
  notes: text(1000),
  photo,
};

const columns = (v: { name: string; nameMl: string; aliases: string; category: string; unit: string; minQty: number; rate: number; location: string; notes: string }) => ({
  name: v.name, name_ml: v.nameMl, aliases: v.aliases, category: v.category, unit: v.unit, min_qty: v.minQty, rate: v.rate, location: v.location, notes: v.notes,
});

async function savePhoto(ctx: Ctx, itemId: number, value: { data: Uint8Array; type: string } | "remove" | null | undefined) {
  if (value === "remove") await ctx.tx.execute({ sql: "DELETE FROM item_images WHERE item_id = ?", args: [itemId] });
  else if (value)
    await ctx.tx.execute({
      sql: `INSERT INTO item_images (item_id, data, type, updated_at) VALUES (?, ?, ?, strftime('%Y%m%d%H%M%f', 'now'))
            ON CONFLICT (item_id) DO UPDATE SET data = excluded.data, type = excluded.type, updated_at = excluded.updated_at`,
      args: [itemId, value.data, value.type],
    });
}

export const inventoryOps: Record<string, Op> = {
  "item.create": op({
    record: "item",
    need: "inventory.change",
    approval: true,
    schema: z.object({ ...fields, total: count }),
    async run(ctx, v) {
      const itemId = await insert(ctx.tx, "items", { business: ctx.biz, ...columns(v), total_qty: v.total });
      await move(ctx, itemId, "created", v.total);
      await savePhoto(ctx, itemId, v.photo);
      return { id: itemId, message: "Item added.", href: `/admin/inventory/${itemId}` };
    },
  }),

  "item.update": op({
    record: "item",
    need: "inventory.change",
    approval: true,
    overwrites: true,
    schema: z.object({ id, ...fields }),
    async run(ctx, v) {
      const item = await liveItem(ctx, v.id);
      await update(ctx.tx, "items", v.id, columns(v));
      if (item.location !== v.location) await move(ctx, v.id, "moved", 0, { note: `${item.location || "—"} → ${v.location || "—"}` });
      await savePhoto(ctx, v.id, v.photo);
      return { message: "Saved.", stock: [v.id] };
    },
  }),

  "item.adjust": op({
    record: "item",
    need: "inventory.change",
    approval: true,
    schema: z.object({
      id,
      kind: z.enum(["purchase", "damaged", "to-repair", "repaired", "scrapped", "lost", "found", "correction"]),
      qty: count,
      note: text(300),
    }),
    async run(ctx, v) {
      const item = await liveItem(ctx, v.id);
      const scaff = ctx.biz === "scaff";
      if (v.kind !== "correction" && v.qty === 0) throw new Problem("Enter how many", undefined, "qty");
      // Pieces in the yard or godown that are fit to use.
      const here = item.total - item.repair - item.damaged - (scaff ? item.withCustomers : await atEvents(ctx.tx, v.id));
      const atMost = (limit: number) => {
        if (v.qty > limit) throw new Problem("Only {n} {unit} can be changed like this.", { n: Math.max(0, limit), unit: item.unit }, "qty");
      };
      let { total, repair, damaged } = item;
      let change = v.qty;
      switch (v.kind) {
        case "purchase":
        case "found":
          total += v.qty;
          break;
        case "damaged":
          atMost(here);
          // Scaffoldings keeps broken pieces apart until they go for repair.
          if (scaff) damaged += v.qty;
          else repair += v.qty;
          break;
        case "to-repair":
          atMost(damaged);
          damaged -= v.qty;
          repair += v.qty;
          break;
        case "repaired":
          atMost(repair);
          repair -= v.qty;
          break;
        case "scrapped":
          atMost(scaff ? damaged : repair);
          if (scaff) damaged -= v.qty;
          else repair -= v.qty;
          total -= v.qty;
          change = -v.qty;
          break;
        case "lost":
          atMost(here);
          total -= v.qty;
          change = -v.qty;
          break;
        case "correction": {
          const least = item.total - here;
          if (v.qty < least) throw new Problem("The count can't be below {n}: those are out, damaged or in repair.", { n: least }, "qty");
          change = v.qty - item.total;
          total = v.qty;
        }
      }
      await update(ctx.tx, "items", v.id, { total_qty: total, repair_qty: repair, damaged_qty: damaged });
      await move(ctx, v.id, v.kind, change, { note: v.note });
      return { message: "Stock updated.", stock: [v.id] };
    },
  }),

  "item.archive": op({
    record: "item",
    need: "inventory.change",
    approval: true,
    schema: z.object({ id, archive: z.enum(["0", "1"]) }),
    async run(ctx, v) {
      await liveItem(ctx, v.id);
      if (v.archive === "1") await refuseIfInUse(ctx, v.id);
      await update(ctx.tx, "items", v.id, { archived: Number(v.archive) });
      return { message: v.archive === "1" ? "Archived." : "Back in the stock list." };
    },
  }),

  "item.delete": op({
    record: "item",
    need: "inventory.change",
    approval: true,
    reason: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      await liveItem(ctx, v.id);
      await refuseIfInUse(ctx, v.id);
      await softDelete(ctx, "items", v.id);
      return { message: "Deleted.", href: "/admin/inventory" };
    },
  }),

  "item.restore": op({
    record: "item",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "items", v.id);
      return { message: "Restored." };
    },
  }),

  "item.import": op({
    record: "item",
    need: "admin",
    silent: true,
    schema: z.object({ file: z.any().optional(), text: z.string().default("") }),
    async run(ctx, v) {
      let input = v.text;
      if (v.file instanceof File && v.file.size > 0) {
        if (v.file.size > 2_000_000) throw new Problem("That file is too large (2 MB at most).");
        input = await v.file.text();
      }
      if (!input.trim()) throw new Problem("Choose a CSV file or paste your list first.");
      const { rows, problems } = readImport(input);
      if (!rows.length) throw new Problem("No items found. The first row needs a column called name.");

      const existing = await ctx.tx.execute({ sql: "SELECT * FROM items WHERE business = ? AND archived = 0 AND deleted_at IS NULL", args: [ctx.biz] });
      const byName = new Map(existing.rows.map((r) => [str(r.name).toLowerCase(), r]));
      let created = 0;
      let updated = 0;
      const touched: number[] = [];
      const listed: number[] = [];
      // A photo from the ready-made ones, only for items that have none yet.
      const picture = async (itemId: number, name: string) => {
        const photo = isPhotoName(name) ? await libraryPhoto(name) : null;
        if (photo) await ctx.tx.execute({ sql: "INSERT INTO item_images (item_id, data, type) VALUES (?, ?, ?) ON CONFLICT DO NOTHING", args: [itemId, photo.data, photo.type] });
      };
      for (const row of rows) {
        const values = {
          category: row.category, unit: row.unit, min_qty: row.minQty, location: row.location,
          ...(row.nameMl && { name_ml: row.nameMl }), ...(row.aliases && { aliases: row.aliases }), ...(row.notes && { notes: row.notes }), ...(row.rate && { rate: row.rate }),
        };
        const found = byName.get(row.name.toLowerCase());
        if (found) {
          const itemId = num(found.id);
          listed.push(itemId);
          const item = await liveItem(ctx, itemId);
          const busy = item.repair + item.damaged + (ctx.biz === "scaff" ? item.withCustomers : await atEvents(ctx.tx, itemId));
          if (row.quantity < busy) {
            problems.push(`${row.name}: ${row.quantity} < ${busy}`);
            continue;
          }
          await update(ctx.tx, "items", itemId, { ...values, total_qty: row.quantity });
          if (row.quantity !== item.total) await move(ctx, itemId, "correction", row.quantity - item.total, { note: "CSV" });
          await picture(itemId, row.photo);
          touched.push(itemId);
          updated++;
        } else {
          const itemId = await insert(ctx.tx, "items", { business: ctx.biz, name: row.name, ...values, total_qty: row.quantity });
          await move(ctx, itemId, "created", row.quantity, { note: "CSV" });
          await picture(itemId, row.photo);
          listed.push(itemId);
          byName.set(row.name.toLowerCase(), { id: itemId } as never);
          created++;
        }
      }
      // The app shows the items in the order of this list, and the others around it as they were.
      const now = await ctx.tx.execute({ sql: `SELECT i.id FROM items i WHERE i.business = ? AND i.deleted_at IS NULL ORDER BY ${listOrderSql}`, args: [ctx.biz] });
      const before = now.rows.map((r) => num(r.id));
      const inList = new Set(listed);
      const start = before.findIndex((itemId) => inList.has(itemId));
      const order = [...before.slice(0, start), ...inList, ...before.slice(start).filter((itemId) => !inList.has(itemId))];
      await ctx.tx.execute({ sql: "UPDATE items SET position = (SELECT j.key + 1 FROM json_each(?) j WHERE j.value = items.id) WHERE id IN (SELECT value FROM json_each(?))", args: [JSON.stringify(order), JSON.stringify(order)] });

      await ctx.log("item.import", "item", 0, null, { Name: `CSV: ${created} + ${updated}`, New: created, Updated: updated, Items: rows.map((r) => `${r.name} × ${r.quantity}`) });
      return { message: "Imported: {created} new, {updated} updated.", vars: { created, updated }, problems, stock: touched };
    },
  }),

  // The ready-made examples for Decorations, for trying things out.
  "sample.add": op({
    record: "item",
    need: "admin",
    silent: true,
    schema: z.object({}).transform(async () => ({ photos: await fetchSamplePhotos() })),
    async run(ctx, { photos }) {
      if (ctx.biz !== "decor") throw new Problem("Check this field");
      await loadSampleData(ctx.tx, photos, ctx.user.name);
      await ctx.log("sample.add", "item", 0, null, { Name: "Sample data" });
      return { message: "Sample data added." };
    },
  }),
  "sample.remove": op({
    record: "item",
    need: "admin",
    silent: true,
    schema: z.object({}),
    async run(ctx) {
      await removeSampleData(ctx.tx, ctx.biz);
      await ctx.log("sample.remove", "item", 0, null, { Name: "Sample data" });
      return { message: "Sample data removed." };
    },
  }),
};
