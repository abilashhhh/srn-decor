import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import { today } from "@/lib/dates";
import { toPaise } from "@/lib/admin/money";
import type { Biz } from "@/lib/admin/permissions";

/*
 * Reading the stock of either business.
 *
 *  Decorations   stock is held by bookings, by date
 *    booked      reserved for, or out at, events overlapping a date range.
 *                Dispatched stock counts as booked until it is returned.
 *    available   total − in repair − booked
 *
 *  Scaffoldings  stock is held by customers, by piece
 *    out         sent to customers and not yet back
 *    available   total − damaged − in repair − out
 */

export type Item = {
  id: number;
  name: string;
  nameMl: string;
  aliases: string;
  category: string;
  unit: string;
  total: number;
  /** Being fixed. In Decorations, damaged pieces go straight here. */
  repair: number;
  /** Scaffoldings only: broken and not yet sent for repair. */
  damaged: number;
  minQty: number;
  /** Scaffoldings only: rent for one piece for one day, in paise. */
  rate: number;
  location: string;
  notes: string;
  archived: boolean;
  deletedAt: string | null;
  updatedAt: string;
  /** Changes whenever the photo does (used to refresh cached images); null when there's no photo. */
  imageVersion: string | null;
};

export type ItemWithStock = Item & {
  /** Reserved or out during the requested range. */
  booked: number;
  /** Physically out right now: at events, or with customers. */
  out: number;
  available: number;
  /** Scaffoldings only: asked for in orders but not sent yet. */
  promised: number;
  /** Lost or missing over time, less any found again. */
  lost: number;
  /** Usable stock is at or below the minimum you want to keep. */
  low: boolean;
};

export type MovementKind =
  | "created" | "purchase" | "damaged" | "to-repair" | "repaired" | "scrapped" | "lost" | "found" | "correction" | "moved"
  | "dispatch" | "return" | "missing" | "returned-damaged";

export type Movement = {
  id: number;
  kind: MovementKind;
  qty: number;
  note: string;
  by: string;
  bookingId: number | null;
  orderId: number | null;
  receiptId: number | null;
  /** The event, or the customer. */
  place: string;
  createdAt: string;
};

const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "bigint" ? Number(v) : Number(v ?? 0));
const str = (v: unknown) => (v == null ? "" : String(v));
const idOrNull = (v: unknown) => (v == null ? null : num(v));

function toItemWithStock(r: Row): ItemWithStock {
  const total = num(r.total_qty);
  const repair = num(r.repair_qty);
  const damaged = num(r.damaged_qty);
  const booked = num(r.booked);
  const usable = total - repair - damaged;
  const minQty = num(r.min_qty);
  return {
    id: num(r.id),
    name: str(r.name),
    nameMl: str(r.name_ml),
    aliases: str(r.aliases),
    category: str(r.category),
    unit: str(r.unit),
    total,
    repair,
    damaged,
    minQty,
    rate: num(r.rate),
    location: str(r.location),
    notes: str(r.notes),
    archived: num(r.archived) === 1,
    deletedAt: r.deleted_at == null ? null : str(r.deleted_at),
    updatedAt: str(r.updated_at),
    imageVersion: r.image_version == null ? null : str(r.image_version),
    booked,
    out: num(r.out_now),
    promised: num(r.promised),
    lost: num(r.lost),
    available: usable - booked,
    low: minQty > 0 && usable <= minQty,
  };
}

/** SQL for the quantity of item `i` held by active bookings overlapping :start–:end. */
export const bookedSql = `COALESCE((
  SELECT SUM(bi.qty) FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id
  WHERE bi.item_id = i.id AND b.id != :exclude AND b.deleted_at IS NULL AND (
    b.status = 'out' OR (b.status = 'reserved' AND b.start_date <= :end AND b.end_date >= :start)
  )
), 0)`;

const outAtEvents = `COALESCE((
  SELECT SUM(bi.qty) FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id WHERE bi.item_id = i.id AND b.status = 'out'
), 0)`;

/** SQL for the pieces of item `i` that customers have now. */
export const withCustomersSql = `COALESCE((SELECT SUM(oi.sent - oi.returned - oi.missing) FROM order_items oi WHERE oi.item_id = i.id), 0)`;

const promisedSql = `COALESCE((
  SELECT SUM(oi.qty - oi.sent) FROM order_items oi JOIN orders o ON o.id = oi.order_id
  WHERE oi.item_id = i.id AND o.status IN ('pending', 'out') AND o.deleted_at IS NULL
), 0)`;

const shared = `(SELECT im.updated_at FROM item_images im WHERE im.item_id = i.id) AS image_version,
  COALESCE((SELECT -SUM(m.qty) FROM stock_movements m WHERE m.item_id = i.id AND m.kind IN ('lost', 'missing', 'found')), 0) AS lost`;

/** SQL that puts Scaffoldings items in the order of the owner's own list. Items added later (position 0) come last. */
export const listOrderSql = "i.position = 0, i.position, i.id";

const columns: Record<Biz, string> = {
  decor: `i.*, ${bookedSql} AS booked, ${outAtEvents} AS out_now, 0 AS promised, ${shared}`,
  scaff: `i.*, ${withCustomersSql} AS booked, ${withCustomersSql} AS out_now, ${promisedSql} AS promised, ${shared}`,
};

export type StockQuery = {
  start?: string;
  end?: string;
  category?: string;
  archived?: boolean;
  /** Leave one booking out of the count (when editing it). */
  excludeBooking?: number;
};

/** Every item with its stock position for a date range (default: today). */
export async function listItemsWithStock(biz: Biz, { start = today(), end = start, category = "", archived = false, excludeBooking = 0 }: StockQuery = {}) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT ${columns[biz]} FROM items i
          WHERE i.business = :biz AND i.archived = :archived AND i.deleted_at IS NULL AND (:category = '' OR i.category = :category)
          ORDER BY ${biz === "scaff" ? listOrderSql : "i.category COLLATE NOCASE, i.name COLLATE NOCASE"}`,
    args: { biz, category, archived: archived ? 1 : 0, ...(biz === "decor" && { start, end, exclude: excludeBooking }) },
  });
  return rows.map(toItemWithStock);
}

export async function getItemWithStock(biz: Biz, id: number) {
  const db = await getDb();
  const date = today();
  const { rows } = await db.execute({
    sql: `SELECT ${columns[biz]} FROM items i WHERE i.id = :id AND i.business = :biz`,
    args: { id, biz, ...(biz === "decor" && { start: date, end: date, exclude: 0 }) },
  });
  return rows[0] ? toItemWithStock(rows[0]) : null;
}

/** Items as the forms that search for them need them. */
export const itemChoices = (items: ItemWithStock[]) =>
  items.map(({ id, name, nameMl, aliases, category, unit, available, rate }) => ({ id, name, nameMl, aliases, category, unit, free: Math.max(0, available), rate }));

/** Every place stock is kept in this business, for the "Stored at" list. */
export const placesOf = (items: Item[]) => [...new Set(items.map((i) => i.location).filter(Boolean))].sort((a, b) => a.localeCompare(b));
export const categoriesOf = (items: Item[]) => [...new Set(items.map((i) => i.category))];

export async function listMovements(itemId: number, limit = 80): Promise<Movement[]> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT m.*, COALESCE(b.title, c.name || CASE WHEN o.site != '' THEN ', ' || o.site ELSE '' END, '') AS place FROM stock_movements m
          LEFT JOIN bookings b ON b.id = m.booking_id
          LEFT JOIN orders o ON o.id = m.order_id
          LEFT JOIN customers c ON c.id = o.customer_id
          WHERE m.item_id = ? ORDER BY m.id DESC LIMIT ?`,
    args: [itemId, limit],
  });
  return rows.map((r) => ({
    id: num(r.id),
    kind: str(r.kind) as MovementKind,
    qty: num(r.qty),
    note: str(r.note),
    by: str(r.user_name),
    bookingId: idOrNull(r.booking_id),
    orderId: idOrNull(r.order_id),
    receiptId: idOrNull(r.receipt_id),
    place: str(r.place),
    createdAt: str(r.created_at),
  }));
}

/** Active and upcoming bookings that use an item. */
export async function bookingsForItem(itemId: number) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT b.id, b.title, b.start_date, b.end_date, b.status, bi.qty FROM booking_items bi
          JOIN bookings b ON b.id = bi.booking_id
          WHERE bi.item_id = ? AND b.deleted_at IS NULL AND (b.status = 'out' OR (b.status = 'reserved' AND b.end_date >= ?))
          ORDER BY b.start_date`,
    args: [itemId, today()],
  });
  return rows.map((r) => ({
    id: num(r.id), title: str(r.title), start: str(r.start_date), end: str(r.end_date), status: str(r.status) as "reserved" | "out", qty: num(r.qty),
  }));
}

/* ------------------------------------------------------------------ */
/*  Photos                                                             */
/* ------------------------------------------------------------------ */

const toPicture = (row?: Row) => (row?.data instanceof ArrayBuffer ? { data: row.data, type: str(row.type) } : null);

export async function getItemImage(biz: Biz, itemId: number) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: "SELECT im.data, im.type FROM item_images im JOIN items i ON i.id = im.item_id WHERE im.item_id = ? AND i.business = ?",
    args: [itemId, biz],
  });
  return toPicture(rows[0]);
}

/** An employee's photo or a business logo. */
export async function getPicture(kind: "employee" | "logo", ref: string | number) {
  const db = await getDb();
  const { rows } = await db.execute({ sql: "SELECT data, type FROM pictures WHERE kind = ? AND ref = ?", args: [kind, String(ref)] });
  return toPicture(rows[0]);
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
  nameMl: ["malayalam", "malayalam name", "name_ml", "name ml"],
  aliases: ["other names", "other_names", "aliases", "alias"],
  rate: ["rate", "rent", "rent per day", "rent_per_day"],
  name: ["name", "item", "item name", "items", "product", "description"],
  category: ["category", "type", "group"],
  quantity: ["quantity", "qty", "total", "stock", "count", "nos", "no"],
  unit: ["unit", "units", "uom"],
  location: ["location", "store", "godown", "place", "rack", "shelf"],
  minQty: ["min", "min qty", "min_qty", "minimum", "reorder", "reorder level", "min stock"],
  notes: ["notes", "note", "remarks", "comment", "comments"],
  photo: ["photo", "picture", "image"],
};

export type ImportRow = { nameMl: string; aliases: string; rate: number; name: string; category: string; quantity: number; unit: string; location: string; minQty: number; notes: string; photo: string };

export function readImport(text: string): { rows: ImportRow[]; problems: string[] } {
  const table = parseTable(text);
  if (table.length < 2) return { rows: [], problems: [] };

  const header = table[0].map((h) => h.toLowerCase().replace(/[^a-z_ ]/g, "").trim());
  const index = Object.fromEntries(
    (Object.keys(columnAliases) as (keyof ImportRow)[]).map((key) => [
      key,
      header.findIndex((h) => columnAliases[key].includes(h)),
    ]),
  ) as Record<keyof ImportRow, number>;
  if (index.name === -1) return { rows: [], problems: [] };

  const problems: string[] = [];
  const rows: ImportRow[] = [];
  table.slice(1).forEach((cells, i) => {
    const get = (key: keyof ImportRow) => (index[key] >= 0 ? (cells[index[key]] ?? "").trim() : "");
    const name = get("name");
    if (!name) return;
    const quantity = Number(get("quantity").replace(/[, ]/g, "") || 0);
    const minQty = Number(get("minQty").replace(/[, ]/g, "") || 0);
    if (!Number.isInteger(quantity) || quantity < 0) {
      problems.push(`${i + 2}. ${name}: “${get("quantity")}” ✕`);
      return;
    }
    const rate = toPaise(get("rate"));
    rows.push({
      nameMl: get("nameMl").slice(0, 120),
      aliases: get("aliases").slice(0, 300),
      rate: Number.isNaN(rate) ? 0 : rate,
      name: name.slice(0, 120),
      category: (get("category") || "General").slice(0, 60),
      quantity,
      unit: (get("unit") || "pcs").slice(0, 20),
      location: get("location").slice(0, 80),
      minQty: Number.isInteger(minQty) && minQty >= 0 ? minQty : 0,
      notes: get("notes").slice(0, 500),
      photo: get("photo").toLowerCase(),
    });
  });
  return { rows, problems };
}


function csvCell(value: string | number) {
  // A leading = + - @ would run as a formula in Excel.
  const s = typeof value === "string" && /^[=+\-@]/.test(value) ? `'${value}` : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function exportCsv(biz: Biz) {
  const items = await listItemsWithStock(biz);
  const scaff = biz === "scaff";
  const header = ["name", "malayalam", "other_names", "category", "unit", "quantity", "in_repair", "out_now", "available_today", "min_qty", "location", "notes", ...(scaff ? ["damaged", "rent_per_day"] : [])];
  const lines = items.map((i) =>
    [i.name, i.nameMl, i.aliases, i.category, i.unit, i.total, i.repair, i.out, Math.max(0, i.available), i.minQty, i.location, i.notes, ...(scaff ? [i.damaged, i.rate / 100] : [])]
      .map(csvCell)
      .join(","),
  );
  // Byte-order mark so Excel reads Malayalam and ₹ correctly.
  return `\uFEFF${[header.join(","), ...lines].join("\n")}\n`;
}

export function totals(items: ItemWithStock[]) {
  const sum = (pick: (i: ItemWithStock) => number) => items.reduce((n, i) => n + pick(i), 0);
  return {
    items: items.length,
    units: sum((i) => i.total),
    available: sum((i) => Math.max(0, i.available)),
    out: sum((i) => i.out),
    repair: sum((i) => i.repair),
    damaged: sum((i) => i.damaged),
    lost: sum((i) => i.lost),
    low: items.filter((i) => i.low),
    overbooked: items.filter((i) => i.available < 0),
  };
}
