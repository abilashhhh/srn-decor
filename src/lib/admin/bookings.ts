import "server-only";
import type { Row, Transaction } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import { today } from "@/lib/dates";

export type BookingStatus = "reserved" | "out" | "returned" | "cancelled";

export type Booking = {
  id: number;
  title: string;
  clientName: string;
  clientPhone: string;
  venue: string;
  start: string;
  end: string;
  status: BookingStatus;
  notes: string;
  enquiryId: number | null;
  dispatchedAt: string | null;
  returnedAt: string | null;
  createdAt: string;
  /** Number of different items, and total pieces. */
  lines: number;
  pieces: number;
};

export type BookingLine = {
  itemId: number;
  name: string;
  unit: string;
  category: string;
  qty: number;
  returnedQty: number | null;
  damagedQty: number;
  imageVersion: string | null;
};

const num = (v: unknown) => (typeof v === "number" ? v : Number(v ?? 0));
const str = (v: unknown) => (v == null ? "" : String(v));

function toBooking(r: Row): Booking {
  return {
    id: num(r.id),
    title: str(r.title),
    clientName: str(r.client_name),
    clientPhone: str(r.client_phone),
    venue: str(r.venue),
    start: str(r.start_date),
    end: str(r.end_date),
    status: str(r.status) as BookingStatus,
    notes: str(r.notes),
    enquiryId: r.enquiry_id == null ? null : num(r.enquiry_id),
    dispatchedAt: r.dispatched_at == null ? null : str(r.dispatched_at),
    returnedAt: r.returned_at == null ? null : str(r.returned_at),
    createdAt: str(r.created_at),
    lines: num(r.lines),
    pieces: num(r.pieces),
  };
}

const bookingSelect = `SELECT b.*,
  (SELECT COUNT(*) FROM booking_items WHERE booking_id = b.id) AS lines,
  (SELECT COALESCE(SUM(qty), 0) FROM booking_items WHERE booking_id = b.id) AS pieces
  FROM bookings b`;

export type BookingView = "active" | "past" | "cancelled" | "all";

export async function listBookings({ view = "active", q = "" }: { view?: BookingView; q?: string } = {}) {
  const db = await getDb();
  const where = {
    active: "b.status IN ('reserved', 'out')",
    past: "b.status = 'returned'",
    cancelled: "b.status = 'cancelled'",
    all: "1 = 1",
  }[view];
  const order = view === "active" ? "b.status = 'out' DESC, b.start_date ASC" : "b.start_date DESC";
  const { rows } = await db.execute({
    sql: `${bookingSelect} WHERE ${where}
          AND (:q = '' OR b.title LIKE '%' || :q || '%' OR b.client_name LIKE '%' || :q || '%' OR b.venue LIKE '%' || :q || '%' OR b.client_phone LIKE '%' || :q || '%')
          ORDER BY ${order} LIMIT 200`,
    args: { q: q.trim() },
  });
  return rows.map(toBooking);
}

/** Everything except cancelled bookings that touches these days, for the calendar. */
export async function listBookingsBetween(from: string, to: string) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `${bookingSelect} WHERE b.status != 'cancelled' AND b.start_date <= :to AND b.end_date >= :from ORDER BY b.start_date, b.id`,
    args: { from, to },
  });
  return rows.map(toBooking);
}

export async function getBooking(id: number) {
  const db = await getDb();
  const [booking, lines] = await Promise.all([
    db.execute({ sql: `${bookingSelect} WHERE b.id = ?`, args: [id] }),
    db.execute({
      sql: `SELECT bi.*, i.name, i.unit, i.category,
              (SELECT im.updated_at FROM item_images im WHERE im.item_id = i.id) AS image_version
            FROM booking_items bi JOIN items i ON i.id = bi.item_id
            WHERE bi.booking_id = ? ORDER BY i.category COLLATE NOCASE, i.name COLLATE NOCASE`,
      args: [id],
    }),
  ]);
  if (!booking.rows[0]) return null;
  return {
    booking: toBooking(booking.rows[0]),
    lines: lines.rows.map(
      (r): BookingLine => ({
        itemId: num(r.item_id),
        name: str(r.name),
        unit: str(r.unit),
        category: str(r.category),
        qty: num(r.qty),
        returnedQty: r.returned_qty == null ? null : num(r.returned_qty),
        damagedQty: num(r.damaged_qty),
        imageVersion: r.image_version == null ? null : str(r.image_version),
      }),
    ),
  };
}

export type BookingInput = {
  title: string;
  clientName: string;
  clientPhone: string;
  venue: string;
  start: string;
  end: string;
  notes: string;
  enquiryId: number | null;
  items: { itemId: number; qty: number }[];
};

/**
 * Checks, inside the write transaction, that every item has enough free
 * stock for the dates. Returns a list of problems (empty when all is well).
 */
async function shortages(tx: Transaction, input: BookingInput, excludeBooking: number) {
  const problems: string[] = [];
  for (const line of input.items) {
    const { rows } = await tx.execute({
      sql: `SELECT i.name, i.unit, i.archived, i.total_qty - i.repair_qty - COALESCE((
              SELECT SUM(bi.qty) FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id
              WHERE bi.item_id = i.id AND b.id != :exclude AND (
                b.status = 'out' OR (b.status = 'reserved' AND b.start_date <= :end AND b.end_date >= :start)
              )), 0) AS available
            FROM items i WHERE i.id = :id`,
      args: { id: line.itemId, start: input.start, end: input.end, exclude: excludeBooking },
    });
    const r = rows[0];
    if (!r) {
      problems.push(`Item #${line.itemId} no longer exists.`);
      continue;
    }
    const available = Math.max(0, num(r.available));
    if (num(r.archived) === 1) problems.push(`${str(r.name)} is archived.`);
    else if (line.qty > available)
      problems.push(`${str(r.name)}: only ${available} ${str(r.unit)} free on these dates (asked for ${line.qty}).`);
  }
  return problems;
}

export async function createBooking(input: BookingInput) {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const problems = await shortages(tx, input, 0);
    if (problems.length) return { problems };
    const result = await tx.execute({
      sql: `INSERT INTO bookings (title, client_name, client_phone, venue, start_date, end_date, notes, enquiry_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [input.title, input.clientName, input.clientPhone, input.venue, input.start, input.end, input.notes, input.enquiryId],
    });
    const id = Number(result.lastInsertRowid);
    for (const line of input.items) {
      await tx.execute({
        sql: "INSERT INTO booking_items (booking_id, item_id, qty) VALUES (?, ?, ?)",
        args: [id, line.itemId, line.qty],
      });
    }
    if (input.enquiryId) {
      await tx.execute({ sql: "UPDATE enquiries SET status = 'booked' WHERE id = ?", args: [input.enquiryId] });
    }
    await tx.commit();
    return { id };
  } finally {
    tx.close();
  }
}

/** Edits a booking that hasn't been dispatched yet. */
export async function updateBooking(id: number, input: BookingInput) {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const current = await tx.execute({ sql: "SELECT status FROM bookings WHERE id = ?", args: [id] });
    if (str(current.rows[0]?.status) !== "reserved") return { problems: ["Only reserved bookings can be edited."] };
    const problems = await shortages(tx, input, id);
    if (problems.length) return { problems };
    await tx.execute({
      sql: `UPDATE bookings SET title = ?, client_name = ?, client_phone = ?, venue = ?, start_date = ?, end_date = ?,
            notes = ?, updated_at = datetime('now') WHERE id = ?`,
      args: [input.title, input.clientName, input.clientPhone, input.venue, input.start, input.end, input.notes, id],
    });
    await tx.execute({ sql: "DELETE FROM booking_items WHERE booking_id = ?", args: [id] });
    for (const line of input.items) {
      await tx.execute({
        sql: "INSERT INTO booking_items (booking_id, item_id, qty) VALUES (?, ?, ?)",
        args: [id, line.itemId, line.qty],
      });
    }
    await tx.commit();
    return { id };
  } finally {
    tx.close();
  }
}

/** Marks a reserved booking as loaded and out at the venue. */
export async function dispatchBooking(id: number) {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const found = await tx.execute({ sql: "SELECT * FROM bookings WHERE id = ?", args: [id] });
    const booking = found.rows[0];
    if (!booking || str(booking.status) !== "reserved") return "Only reserved bookings can be dispatched.";
    const input = {
      start: str(booking.start_date),
      end: str(booking.end_date),
      items: (await tx.execute({ sql: "SELECT item_id, qty FROM booking_items WHERE booking_id = ?", args: [id] })).rows.map(
        (r) => ({ itemId: num(r.item_id), qty: num(r.qty) }),
      ),
    } as BookingInput;
    // Stock could have gone for repair since the booking was made.
    const problems = await shortages(tx, input, id);
    if (problems.length) return problems.join(" ");
    await tx.execute({
      sql: "UPDATE bookings SET status = 'out', dispatched_at = datetime('now'), updated_at = datetime('now') WHERE id = ?",
      args: [id],
    });
    for (const line of input.items) {
      await tx.execute({
        sql: "INSERT INTO stock_movements (item_id, kind, qty, note, booking_id) VALUES (?, 'dispatch', ?, '', ?)",
        args: [line.itemId, -line.qty, id],
      });
    }
    await tx.commit();
    return null;
  } finally {
    tx.close();
  }
}

/**
 * Checks stock back in. For each item: how many came back, and how many
 * of those are damaged (they go to repair). Anything not returned is
 * recorded as missing and removed from stock.
 */
export async function returnBooking(id: number, returns: { itemId: number; returned: number; damaged: number }[]) {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const found = await tx.execute({ sql: "SELECT status FROM bookings WHERE id = ?", args: [id] });
    if (str(found.rows[0]?.status) !== "out") return "Only dispatched bookings can be returned.";
    const lines = await tx.execute({ sql: "SELECT item_id, qty FROM booking_items WHERE booking_id = ?", args: [id] });

    for (const r of lines.rows) {
      const itemId = num(r.item_id);
      const qty = num(r.qty);
      const entry = returns.find((x) => x.itemId === itemId) ?? { itemId, returned: qty, damaged: 0 };
      const returned = Math.min(Math.max(0, entry.returned), qty);
      const damaged = Math.min(Math.max(0, entry.damaged), returned);
      const missing = qty - returned;

      await tx.execute({
        sql: "UPDATE booking_items SET returned_qty = ?, damaged_qty = ? WHERE booking_id = ? AND item_id = ?",
        args: [returned, damaged, id, itemId],
      });
      await tx.execute({
        sql: `UPDATE items SET total_qty = MAX(0, total_qty - ?), repair_qty = repair_qty + ?, updated_at = datetime('now')
              WHERE id = ?`,
        args: [missing, damaged, itemId],
      });
      const log = (kind: string, n: number) =>
        tx.execute({
          sql: "INSERT INTO stock_movements (item_id, kind, qty, note, booking_id) VALUES (?, ?, ?, '', ?)",
          args: [itemId, kind, n, id],
        });
      await log("return", returned);
      if (damaged) await log("returned-damaged", damaged);
      if (missing) await log("missing", -missing);
    }

    await tx.execute({
      sql: "UPDATE bookings SET status = 'returned', returned_at = datetime('now'), updated_at = datetime('now') WHERE id = ?",
      args: [id],
    });
    await tx.commit();
    return null;
  } finally {
    tx.close();
  }
}

export async function cancelBooking(id: number) {
  const db = await getDb();
  const result = await db.execute({
    sql: "UPDATE bookings SET status = 'cancelled', updated_at = datetime('now') WHERE id = ? AND status = 'reserved'",
    args: [id],
  });
  return result.rowsAffected ? null : "Only reserved bookings can be cancelled.";
}

/** Bookings that are out now, and those starting within `days`. */
export async function bookingOverview(days = 14) {
  const db = await getDb();
  const date = today();
  const until = new Date(`${date}T00:00:00Z`);
  until.setUTCDate(until.getUTCDate() + days);
  const [out, upcoming] = await Promise.all([
    db.execute(`${bookingSelect} WHERE b.status = 'out' ORDER BY b.end_date`),
    db.execute({
      sql: `${bookingSelect} WHERE b.status = 'reserved' AND b.end_date >= ? AND b.start_date <= ? ORDER BY b.start_date`,
      args: [date, until.toISOString().slice(0, 10)],
    }),
  ]);
  return { out: out.rows.map(toBooking), upcoming: upcoming.rows.map(toBooking) };
}
