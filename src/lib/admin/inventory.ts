import "server-only";
import type { InStatement, Row } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import { today } from "@/lib/dates";

/*
 * Inventory rules
 *  - total      every piece the business owns
 *  - in repair  owned but not usable (damaged, being fixed)
 *  - booked     reserved for, or out at, events overlapping a date range.
 *               Stock that has been dispatched counts as booked until it
 *               is marked returned, even past the event's end date.
 *  - available  total − in repair − booked
 */

export type Item = {
  id: number;
  name: string;
  category: string;
  unit: string;
  total: number;
  repair: number;
  minQty: number;
  location: string;
  notes: string;
  archived: boolean;
  updatedAt: string;
  /** Changes whenever the photo does (used to refresh cached images); null when there's no photo. */
  imageVersion: string | null;
};

export type ItemWithStock = Item & {
  /** Reserved or out during the requested range. */
  booked: number;
  /** Physically out at events right now. */
  out: number;
  available: number;
  /** Usable stock is at or below the minimum you want to keep. */
  low: boolean;
};

export type MovementKind =
  | "created"
  | "purchase"
  | "damaged"
  | "repaired"
  | "lost"
  | "correction"
  | "dispatch"
  | "return"
  | "missing"
  | "returned-damaged";

export type Movement = {
  id: number;
  kind: MovementKind;
  qty: number;
  note: string;
  bookingId: number | null;
  bookingTitle: string | null;
  createdAt: string;
};

const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "bigint" ? Number(v) : Number(v ?? 0));
const str = (v: unknown) => (v == null ? "" : String(v));

function toItem(r: Row): Item {
  return {
    id: num(r.id),
    name: str(r.name),
    category: str(r.category),
    unit: str(r.unit),
    total: num(r.total_qty),
    repair: num(r.repair_qty),
    minQty: num(r.min_qty),
    location: str(r.location),
    notes: str(r.notes),
    archived: num(r.archived) === 1,
    updatedAt: str(r.updated_at),
    imageVersion: r.image_version == null ? null : str(r.image_version),
  };
}

function toItemWithStock(r: Row): ItemWithStock {
  const item = toItem(r);
  const booked = num(r.booked);
  const usable = item.total - item.repair;
  return {
    ...item,
    booked,
    out: num(r.out_now),
    available: usable - booked,
    low: item.minQty > 0 && usable <= item.minQty,
  };
}

/** SQL for the quantity booked by active bookings overlapping :start–:end. */
const bookedSql = `COALESCE((
  SELECT SUM(bi.qty) FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id
  WHERE bi.item_id = i.id AND b.id != :exclude AND (
    b.status = 'out' OR (b.status = 'reserved' AND b.start_date <= :end AND b.end_date >= :start)
  )
), 0)`;

const imageSql = `(SELECT im.updated_at FROM item_images im WHERE im.item_id = i.id)`;

const outSql = `COALESCE((
  SELECT SUM(bi.qty) FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id
  WHERE bi.item_id = i.id AND b.status = 'out'
), 0)`;

export type StockQuery = {
  start?: string;
  end?: string;
  q?: string;
  category?: string;
  archived?: boolean;
  /** Leave one booking out of the count (when editing it). */
  excludeBooking?: number;
};

/** Every item with its stock position for a date range (default: today). */
export async function listItemsWithStock({
  start = today(),
  end = start,
  q = "",
  category = "",
  archived = false,
  excludeBooking = 0,
}: StockQuery = {}) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT i.*, ${bookedSql} AS booked, ${outSql} AS out_now, ${imageSql} AS image_version
          FROM items i
          WHERE i.archived = :archived
            AND (:q = '' OR i.name LIKE '%' || :q || '%' OR i.location LIKE '%' || :q || '%')
            AND (:category = '' OR i.category = :category)
          ORDER BY i.category COLLATE NOCASE, i.name COLLATE NOCASE`,
    args: { start, end, q: q.trim(), category, archived: archived ? 1 : 0, exclude: excludeBooking },
  });
  return rows.map(toItemWithStock);
}

export async function getItemWithStock(id: number) {
  const db = await getDb();
  const date = today();
  const { rows } = await db.execute({
    sql: `SELECT i.*, ${bookedSql} AS booked, ${outSql} AS out_now, ${imageSql} AS image_version FROM items i WHERE i.id = :id`,
    args: { id, start: date, end: date, exclude: 0 },
  });
  return rows[0] ? toItemWithStock(rows[0]) : null;
}

export async function listCategories() {
  const db = await getDb();
  const { rows } = await db.execute(
    "SELECT category, COUNT(*) AS n FROM items WHERE archived = 0 GROUP BY category ORDER BY category COLLATE NOCASE",
  );
  return rows.map((r) => ({ name: str(r.category), count: num(r.n) }));
}

export type ItemInput = {
  name: string;
  category: string;
  unit: string;
  minQty: number;
  location: string;
  notes: string;
};

function movement(itemId: number | string, kind: MovementKind, qty: number, note = "", bookingId: number | null = null): InStatement {
  return {
    sql: "INSERT INTO stock_movements (item_id, kind, qty, note, booking_id) VALUES (?, ?, ?, ?, ?)",
    args: [itemId, kind, qty, note, bookingId],
  };
}

export async function createItem(input: ItemInput & { total: number }) {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const result = await tx.execute({
      sql: `INSERT INTO items (name, category, unit, total_qty, min_qty, location, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [input.name, input.category, input.unit, input.total, input.minQty, input.location, input.notes],
    });
    const id = Number(result.lastInsertRowid);
    await tx.execute(movement(id, "created", input.total, "Added to inventory"));
    await tx.commit();
    return id;
  } finally {
    tx.close();
  }
}

export async function updateItem(id: number, input: ItemInput) {
  const db = await getDb();
  await db.execute({
    sql: `UPDATE items SET name = ?, category = ?, unit = ?, min_qty = ?, location = ?, notes = ?,
          updated_at = datetime('now') WHERE id = ?`,
    args: [input.name, input.category, input.unit, input.minQty, input.location, input.notes, id],
  });
}

export async function setArchived(id: number, archived: boolean) {
  const db = await getDb();
  if (archived) {
    const { rows } = await db.execute({
      sql: `SELECT COUNT(*) AS n FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id
            WHERE bi.item_id = ? AND b.status IN ('reserved', 'out')`,
      args: [id],
    });
    if (num(rows[0]?.n) > 0) return "This item is on an active booking. Return or cancel it first.";
  }
  await db.execute({
    sql: "UPDATE items SET archived = ?, updated_at = datetime('now') WHERE id = ?",
    args: [archived ? 1 : 0, id],
  });
  return null;
}

/* ------------------------------------------------------------------ */
/*  Photos                                                             */
/* ------------------------------------------------------------------ */

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export async function setItemImage(itemId: number, data: ArrayBuffer, type: string) {
  const db = await getDb();
  await db.execute({
    sql: `INSERT INTO item_images (item_id, data, type, updated_at) VALUES (?, ?, ?, strftime('%Y%m%d%H%M%f', 'now'))
          ON CONFLICT (item_id) DO UPDATE SET data = excluded.data, type = excluded.type, updated_at = excluded.updated_at`,
    args: [itemId, new Uint8Array(data), type],
  });
}

export async function removeItemImage(itemId: number) {
  const db = await getDb();
  await db.execute({ sql: "DELETE FROM item_images WHERE item_id = ?", args: [itemId] });
}

export async function getItemImage(itemId: number) {
  const db = await getDb();
  const { rows } = await db.execute({ sql: "SELECT data, type FROM item_images WHERE item_id = ?", args: [itemId] });
  const row = rows[0];
  if (!row || !(row.data instanceof ArrayBuffer)) return null;
  return { data: row.data, type: str(row.type) };
}

export type Adjustment = "purchase" | "damaged" | "repaired" | "lost" | "correction";

/** Changes stock by hand and records why. Returns an error message, or null. */
export async function adjustStock(id: number, kind: Adjustment, qty: number, note: string) {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const { rows } = await tx.execute({ sql: "SELECT * FROM items WHERE id = ?", args: [id] });
    if (!rows[0]) return "Item not found.";
    const item = toItem(rows[0]);
    const usable = item.total - item.repair;
    let total = item.total;
    let repair = item.repair;
    let delta = qty;

    switch (kind) {
      case "purchase":
        total += qty;
        break;
      case "damaged":
        if (qty > usable) return `Only ${usable} ${item.unit} are usable, so that many at most can go for repair.`;
        repair += qty;
        break;
      case "repaired":
        if (qty > item.repair) return `Only ${item.repair} ${item.unit} are in repair.`;
        repair -= qty;
        break;
      case "lost":
        if (qty > usable) return `Only ${usable} ${item.unit} are usable.`;
        total -= qty;
        break;
      case "correction":
        if (qty < item.repair) return `The count can't be below the ${item.repair} ${item.unit} in repair.`;
        delta = qty - item.total;
        total = qty;
        break;
    }

    await tx.execute({
      sql: "UPDATE items SET total_qty = ?, repair_qty = ?, updated_at = datetime('now') WHERE id = ?",
      args: [total, repair, id],
    });
    await tx.execute(movement(id, kind, delta, note));
    await tx.commit();
    return null;
  } finally {
    tx.close();
  }
}

export async function listMovements(itemId: number, limit = 60): Promise<Movement[]> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT m.*, b.title AS booking_title FROM stock_movements m
          LEFT JOIN bookings b ON b.id = m.booking_id
          WHERE m.item_id = ? ORDER BY m.id DESC LIMIT ?`,
    args: [itemId, limit],
  });
  return rows.map((r) => ({
    id: num(r.id),
    kind: str(r.kind) as MovementKind,
    qty: num(r.qty),
    note: str(r.note),
    bookingId: r.booking_id == null ? null : num(r.booking_id),
    bookingTitle: r.booking_title == null ? null : str(r.booking_title),
    createdAt: str(r.created_at),
  }));
}

/** Active and upcoming bookings that use an item. */
export async function bookingsForItem(itemId: number) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT b.id, b.title, b.start_date, b.end_date, b.status, bi.qty FROM booking_items bi
          JOIN bookings b ON b.id = bi.booking_id
          WHERE bi.item_id = ? AND (b.status = 'out' OR (b.status = 'reserved' AND b.end_date >= ?))
          ORDER BY b.start_date`,
    args: [itemId, today()],
  });
  return rows.map((r) => ({
    id: num(r.id),
    title: str(r.title),
    start: str(r.start_date),
    end: str(r.end_date),
    status: str(r.status),
    qty: num(r.qty),
  }));
}

/* ------------------------------------------------------------------ */
/*  Import & export                                                    */
/* ------------------------------------------------------------------ */

/** Parses CSV, or tab-separated text pasted from Excel / Google Sheets. */
export function parseTable(text: string) {
  const clean = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n").trim();
  const firstLine = clean.split("\n", 1)[0] ?? "";
  const delimiter = firstLine.includes("\t") ? "\t" : firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (quoted) {
      if (c === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (c === "\n") {
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

const columnAliases: Record<keyof ImportRow, string[]> = {
  name: ["name", "item", "item name", "items", "product", "description"],
  category: ["category", "type", "group"],
  quantity: ["quantity", "qty", "total", "stock", "count", "nos", "no"],
  unit: ["unit", "units", "uom"],
  location: ["location", "store", "godown", "place", "rack", "shelf"],
  minQty: ["min", "min qty", "min_qty", "minimum", "reorder", "reorder level", "min stock"],
  notes: ["notes", "note", "remarks", "comment", "comments"],
};

type ImportRow = { name: string; category: string; quantity: number; unit: string; location: string; minQty: number; notes: string };

export function readImport(text: string): { rows: ImportRow[]; problems: string[] } {
  const table = parseTable(text);
  if (table.length < 2) return { rows: [], problems: ["Add a header row and at least one item."] };

  const header = table[0].map((h) => h.toLowerCase().replace(/[^a-z_ ]/g, "").trim());
  const index = Object.fromEntries(
    (Object.keys(columnAliases) as (keyof ImportRow)[]).map((key) => [
      key,
      header.findIndex((h) => columnAliases[key].includes(h)),
    ]),
  ) as Record<keyof ImportRow, number>;
  if (index.name === -1) return { rows: [], problems: ['No "name" column found in the header row.'] };

  const problems: string[] = [];
  const rows: ImportRow[] = [];
  table.slice(1).forEach((cells, i) => {
    const get = (key: keyof ImportRow) => (index[key] >= 0 ? (cells[index[key]] ?? "").trim() : "");
    const name = get("name");
    if (!name) return;
    const quantity = Number(get("quantity").replace(/[, ]/g, "") || 0);
    const minQty = Number(get("minQty").replace(/[, ]/g, "") || 0);
    if (!Number.isInteger(quantity) || quantity < 0) {
      problems.push(`Row ${i + 2} (${name}): quantity "${get("quantity")}" isn't a whole number — skipped.`);
      return;
    }
    rows.push({
      name: name.slice(0, 120),
      category: (get("category") || "General").slice(0, 60),
      quantity,
      unit: (get("unit") || "pcs").slice(0, 20),
      location: get("location").slice(0, 80),
      minQty: Number.isInteger(minQty) && minQty >= 0 ? minQty : 0,
      notes: get("notes").slice(0, 500),
    });
  });
  return { rows, problems };
}

/** Adds new items and updates existing ones (matched by name). */
export async function importItems(rows: ImportRow[]) {
  const db = await getDb();
  const tx = await db.transaction("write");
  let created = 0;
  let updated = 0;
  const skipped: string[] = [];
  try {
    for (const row of rows) {
      const existing = await tx.execute({
        sql: "SELECT * FROM items WHERE name = ? COLLATE NOCASE AND archived = 0 LIMIT 1",
        args: [row.name],
      });
      if (existing.rows[0]) {
        const item = toItem(existing.rows[0]);
        if (row.quantity < item.repair) {
          skipped.push(`${row.name}: quantity is below the ${item.repair} in repair.`);
          continue;
        }
        await tx.execute({
          sql: `UPDATE items SET category = ?, unit = ?, total_qty = ?, min_qty = ?, location = ?,
                notes = CASE WHEN ? = '' THEN notes ELSE ? END, updated_at = datetime('now') WHERE id = ?`,
          args: [row.category, row.unit, row.quantity, row.minQty, row.location, row.notes, row.notes, item.id],
        });
        if (row.quantity !== item.total) await tx.execute(movement(item.id, "correction", row.quantity - item.total, "Imported"));
        updated++;
      } else {
        const result = await tx.execute({
          sql: `INSERT INTO items (name, category, unit, total_qty, min_qty, location, notes) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          args: [row.name, row.category, row.unit, row.quantity, row.minQty, row.location, row.notes],
        });
        await tx.execute(movement(Number(result.lastInsertRowid), "created", row.quantity, "Imported"));
        created++;
      }
    }
    await tx.commit();
    return { created, updated, skipped };
  } finally {
    tx.close();
  }
}

function csvCell(value: string | number) {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function exportCsv() {
  const items = await listItemsWithStock();
  const header = ["name", "category", "unit", "quantity", "in_repair", "out_now", "available_today", "min_qty", "location", "notes"];
  const lines = items.map((i) =>
    [i.name, i.category, i.unit, i.total, i.repair, i.out, Math.max(0, i.available), i.minQty, i.location, i.notes]
      .map(csvCell)
      .join(","),
  );
  // Byte-order mark so Excel reads Malayalam and ₹ correctly.
  return `﻿${[header.join(","), ...lines].join("\n")}\n`;
}

/* ------------------------------------------------------------------ */
/*  Dashboard                                                          */
/* ------------------------------------------------------------------ */

export async function inventoryTotals() {
  const items = await listItemsWithStock();
  return {
    items: items.length,
    units: items.reduce((s, i) => s + i.total, 0),
    available: items.reduce((s, i) => s + Math.max(0, i.available), 0),
    out: items.reduce((s, i) => s + i.out, 0),
    repair: items.reduce((s, i) => s + i.repair, 0),
    low: items.filter((i) => i.low),
    overbooked: items.filter((i) => i.available < 0),
  };
}

