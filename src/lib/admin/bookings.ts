import "server-only";
import type { Row } from "@libsql/client";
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
  customerId: number | null;
  createdBy: string;
  deletedAt: string | null;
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
    customerId: r.customer_id == null ? null : num(r.customer_id),
    createdBy: str(r.created_by),
    deletedAt: r.deleted_at == null ? null : str(r.deleted_at),
    lines: num(r.lines),
    pieces: num(r.pieces),
  };
}

const bookingSelect = `SELECT b.*,
  (SELECT COUNT(*) FROM booking_items WHERE booking_id = b.id) AS lines,
  (SELECT COALESCE(SUM(qty), 0) FROM booking_items WHERE booking_id = b.id) AS pieces
  FROM bookings b`;

export type BookingView = "active" | "past" | "cancelled" | "all";

/** Bookings in a view, for the list to search through. */
export async function listBookings(view: BookingView = "active") {
  const db = await getDb();
  const where = {
    active: "b.status IN ('reserved', 'out')",
    past: "b.status = 'returned'",
    cancelled: "b.status = 'cancelled'",
    all: "1 = 1",
  }[view];
  const order = view === "active" ? "b.status = 'out' DESC, b.start_date ASC" : "b.start_date DESC";
  const { rows } = await db.execute(`${bookingSelect} WHERE ${where} AND b.deleted_at IS NULL ORDER BY ${order} LIMIT 1000`);
  return rows.map(toBooking);
}

/** Everything except cancelled bookings that touches these days, for the calendar. */
export async function listBookingsBetween(from: string, to: string) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `${bookingSelect} WHERE b.status != 'cancelled' AND b.deleted_at IS NULL AND b.start_date <= :to AND b.end_date >= :from ORDER BY b.start_date, b.id`,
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

/** Bookings that are out now, and those starting within `days`. */
export async function bookingOverview(days = 14) {
  const db = await getDb();
  const date = today();
  const until = new Date(`${date}T00:00:00Z`);
  until.setUTCDate(until.getUTCDate() + days);
  const [out, upcoming] = await Promise.all([
    db.execute(`${bookingSelect} WHERE b.status = 'out' AND b.deleted_at IS NULL ORDER BY b.end_date`),
    db.execute({
      sql: `${bookingSelect} WHERE b.status = 'reserved' AND b.deleted_at IS NULL AND b.end_date >= ? AND b.start_date <= ? ORDER BY b.start_date`,
      args: [date, until.toISOString().slice(0, 10)],
    }),
  ]);
  return { out: out.rows.map(toBooking), upcoming: upcoming.rows.map(toBooking) };
}

/** A customer's bookings, newest first. */
export async function bookingsForCustomer(customerId: number) {
  const db = await getDb();
  const { rows } = await db.execute({ sql: `${bookingSelect} WHERE b.customer_id = ? AND b.deleted_at IS NULL ORDER BY b.start_date DESC LIMIT 100`, args: [customerId] });
  return rows.map(toBooking);
}
