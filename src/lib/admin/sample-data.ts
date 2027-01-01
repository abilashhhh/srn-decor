import "server-only";
import type { InValue, Transaction } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import { addDays, today } from "@/lib/dates";
import { Problem } from "@/lib/admin/i18n";
import type { Biz } from "@/lib/admin/permissions";
import { unsplash } from "@/lib/utils";

/*
 * A few made-up records for Decorations, for trying things out. Every
 * name ends in "(sample)", the phone numbers can't be real ones, and each row
 * is marked `sample = 1`, so "Remove sample data" clears these and anything
 * made for a sample customer or employee, and nothing else.
 */

const tag = (name: string) => `${name} (sample)`;

type SampleItem = { name: string; category: string; unit: string; total: number; repair?: number; min: number; location: string; photo?: string };
type Line = [item: string, qty: number];
type Person = { name: string; phone: string; address: string };
type Worker = { name: string; nameMl: string; phone: string; wage: number };

const items: SampleItem[] = [
  { name: "White chair", category: "Furniture", unit: "pcs", total: 200, repair: 5, min: 50, location: "Godown" },
  { name: "Round table", category: "Furniture", unit: "pcs", total: 40, min: 10, location: "Godown", photo: "1772127822514-682aeffcc0d3" },
  { name: "Brass nilavilakku", category: "Traditional", unit: "pcs", total: 12, min: 4, location: "Store room" },
  { name: "Ivory drape", category: "Drapes", unit: "pcs", total: 60, repair: 4, min: 20, location: "Store room", photo: "1772127822525-7eda37383b9f" },
  { name: "Marigold garland", category: "Flowers", unit: "strands", total: 300, min: 100, location: "Store room", photo: "1789971649652-ae5dfeeaa7b4" },
  { name: "Mandapam frame", category: "Stage", unit: "sets", total: 2, min: 1, location: "Godown", photo: "1587271636175-90d58cdad458" },
];

const people: Person[] = [
  { name: "Lakshmi", phone: "1234500001", address: "Ottapalam" },
  { name: "Ramesh", phone: "1234500002", address: "Alathur" },
];

const workers: Worker[] = [
  { name: "Manoj", nameMl: "മനോജ്", phone: "1234500005", wage: 90000 },
  { name: "Bindu", nameMl: "ബിന്ദു", phone: "1234500006", wage: 80000 },
];

/** `start` and `end` are days from today. */
const bookings: { title: string; client: number; venue: string; start: number; end: number; status: "reserved" | "out" | "returned"; lines: Line[] }[] = [
  { title: "Wedding", client: 0, venue: "Auditorium, Ottapalam", start: -1, end: 1, status: "out", lines: [["White chair", 120], ["Round table", 20], ["Mandapam frame", 1], ["Ivory drape", 30]] },
  { title: "Housewarming", client: 1, venue: "Alathur", start: 9, end: 9, status: "reserved", lines: [["Brass nilavilakku", 4], ["Marigold garland", 60], ["White chair", 50]] },
  { title: "Birthday", client: 1, venue: "Alathur", start: -12, end: -12, status: "returned", lines: [["White chair", 60], ["Round table", 8]] },
];

const enquiries = [
  { name: "Nimisha", phone: "1234500009", eventType: "Wedding Decor", date: 45, guests: "300 – 600", location: "Palakkad", message: "Kerala style mandapam." },
  { name: "അരുൺ", phone: "1234500010", eventType: "ജന്മദിനം", date: 12, guests: "50 – 150", location: "മലമ്പുഴ", message: "മകളുടെ ഒന്നാം പിറന്നാൾ." },
];

/** SQLite timestamp on `date`, at `hour` (UTC). */
const stamp = (date: string, hour = 6) => `${date} ${String(hour).padStart(2, "0")}:30:00`;

async function fetchPhoto(id: string) {
  try {
    const res = await fetch(unsplash(id, 800), { signal: AbortSignal.timeout(8000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png|webp)/.test(type)) return null;
    return { data: new Uint8Array(await res.arrayBuffer()), type: type.split(";")[0] };
  } catch {
    return null;
  }
}

const marked = ["items", "bookings", "enquiries", "customers", "orders", "employees"];

export async function hasSampleData(biz: Biz) {
  const { rows } = await (await getDb()).execute({ sql: `SELECT ${marked.map((t) => `EXISTS (SELECT 1 FROM ${t} WHERE sample = 1 AND business = :biz)`).join(" OR ")} AS n`, args: { biz } });
  return Number(rows[0]?.n ?? 0) > 0;
}

export type SamplePhotos = Map<string, { data: Uint8Array; type: string } | null>;

/** Fetched before the transaction starts; any that fail are simply skipped. */
export async function fetchSamplePhotos(): Promise<SamplePhotos> {
  return new Map(await Promise.all(items.map(async (i) => [i.name, i.photo ? await fetchPhoto(i.photo) : null] as const)));
}

export async function loadSampleData(tx: Transaction, photos: SamplePhotos, by: string) {
  const date = today();
  const day = (n: number) => addDays(date, n);
  const add = async (table: string, values: Record<string, InValue>) => {
    const keys = Object.keys(values);
    const { lastInsertRowid } = await tx.execute({ sql: `INSERT INTO ${table} (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`, args: Object.values(values) });
    return Number(lastInsertRowid);
  };
  const log = (item_id: number, kind: string, qty: number, created_at: string, link: { booking_id?: number } = {}) =>
    add("stock_movements", { item_id, kind, qty, created_at, note: "", user_name: by, ...link });

  const business: Biz = "decor";
  const there = await tx.execute({ sql: "SELECT 1 FROM items WHERE sample = 1 AND business = ? LIMIT 1", args: [business] });
  if (there.rows.length) return;
  const added = stamp(day(-30), 5);
  const ids = new Map<string, number>();
  for (const i of items) {
    const id = await add("items", {
      business, name: tag(i.name), category: i.category, unit: i.unit, total_qty: i.total, repair_qty: i.repair ?? 0,
      min_qty: i.min, location: i.location, sample: 1, created_at: added, updated_at: added,
    });
    ids.set(i.name, id);
    await log(id, "created", i.total, added);
    const photo = photos.get(i.name);
    if (photo) await add("item_images", { item_id: id, data: photo.data, type: photo.type });
  }
  const clients: number[] = [];
  for (const c of people) clients.push(await add("customers", { business, name: tag(c.name), phone: c.phone, address: c.address, sample: 1 }));

  for (const w of workers) {
    const employee_id = await add("employees", { business, name: tag(w.name), name_ml: w.nameMl, phone: w.phone, joined: day(-200), daily_wage: w.wage, sample: 1 });
    for (const n of [-3, -2, -1]) await add("attendance", { employee_id, business, date: day(n), status: "present", check_in: "08:30", check_out: "17:30", wage: w.wage });
  }

  for (const e of enquiries) {
    await add("enquiries", { business, name: tag(e.name), phone: e.phone, event_type: e.eventType, event_date: day(e.date), guests: e.guests, location: e.location, message: e.message, sample: 1 });
  }
  for (const b of bookings) {
    const out = b.status === "reserved" ? null : stamp(day(b.start - 1), 11);
    const back = b.status === "returned" ? stamp(day(b.end + 1), 8) : null;
    const id = await add("bookings", {
      business, title: tag(b.title), customer_id: clients[b.client], client_name: tag(people[b.client].name), client_phone: people[b.client].phone, venue: b.venue,
      start_date: day(b.start), end_date: day(b.end), status: b.status, dispatched_at: out, returned_at: back, created_by: by, sample: 1,
    });
    for (const [name, qty] of b.lines) {
      const item_id = ids.get(name)!;
      await add("booking_items", { booking_id: id, item_id, qty, returned_qty: back ? qty : null });
      if (out) await log(item_id, "dispatch", -qty, out, { booking_id: id });
      if (back) await log(item_id, "return", qty, back, { booking_id: id });
    }
  }
}

/** Deletes every sample row of one business, and whatever was made for a sample customer or employee. Refuses if your own work uses a sample item. */
export async function removeSampleData(tx: Transaction, biz: Biz) {
  const sample = `sample = 1 AND business = '${biz === "scaff" ? "scaff" : "decor"}'`;
  const item = `SELECT id FROM items WHERE ${sample}`;
  const customer = `SELECT id FROM customers WHERE ${sample}`;
  const employee = `SELECT id FROM employees WHERE ${sample}`;
  const booking = `SELECT id FROM bookings WHERE (${sample}) OR customer_id IN (${customer})`;
  const order = `SELECT id FROM orders WHERE (${sample}) OR customer_id IN (${customer})`;
  const invoice = `SELECT id FROM invoices WHERE customer_id IN (${customer})`;
  const { rows } = await tx.execute(
    `SELECT EXISTS (SELECT 1 FROM booking_items WHERE item_id IN (${item}) AND booking_id NOT IN (${booking}))
         OR EXISTS (SELECT 1 FROM order_items WHERE item_id IN (${item}) AND order_id NOT IN (${order})) AS n`,
  );
  if (Number(rows[0]?.n ?? 0) > 0) throw new Problem("Some of your own bookings use sample items. Remove those items from the bookings first.");
  // A real item sent to a sample customer must come back first, or its count would be wrong.
  const out = await tx.execute(
    `SELECT EXISTS (SELECT 1 FROM order_items WHERE order_id IN (${order}) AND item_id NOT IN (${item}) AND sent > returned + missing)
         OR EXISTS (SELECT 1 FROM booking_items WHERE item_id NOT IN (${item}) AND booking_id IN (SELECT id FROM bookings WHERE status = 'out' AND id IN (${booking}))) AS n`,
  );
  if (Number(out.rows[0]?.n ?? 0) > 0) throw new Problem("Some of your own stock is out with a sample customer. Take it back first.");
  await tx.batch([
    `DELETE FROM invoice_items WHERE invoice_id IN (${invoice})`,
    `DELETE FROM payments WHERE customer_id IN (${customer})`,
    `DELETE FROM invoices WHERE customer_id IN (${customer})`,
    `DELETE FROM receipt_items WHERE receipt_id IN (SELECT id FROM receipts WHERE order_id IN (${order}))`,
    `DELETE FROM receipts WHERE order_id IN (${order})`,
    `DELETE FROM stock_movements WHERE item_id IN (${item})`,
    `DELETE FROM order_items WHERE order_id IN (${order})`,
    `DELETE FROM booking_items WHERE booking_id IN (${booking})`,
    // Movements of your own items stay, without a link to the order that is gone.
    `UPDATE stock_movements SET booking_id = NULL WHERE booking_id IN (${booking})`,
    `UPDATE stock_movements SET order_id = NULL, receipt_id = NULL WHERE order_id IN (${order})`,
    `DELETE FROM orders WHERE id IN (${order})`,
    `DELETE FROM bookings WHERE id IN (${booking})`,
    `DELETE FROM enquiries WHERE ${sample}`,
    `DELETE FROM item_images WHERE item_id IN (${item})`,
    `DELETE FROM items WHERE ${sample}`,
    `UPDATE users SET employee_id = NULL WHERE employee_id IN (${employee})`,
    `DELETE FROM wage_payments WHERE employee_id IN (${employee})`,
    `DELETE FROM attendance WHERE employee_id IN (${employee})`,
    `DELETE FROM pictures WHERE kind = 'employee' AND ref IN (SELECT CAST(id AS TEXT) FROM employees WHERE ${sample})`,
    `DELETE FROM employees WHERE ${sample}`,
    `DELETE FROM customers WHERE ${sample}`,
  ]);
}
