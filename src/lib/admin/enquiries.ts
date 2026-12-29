import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import type { EnquiryInput } from "@/lib/enquiry";

export type EnquiryStatus = "new" | "contacted" | "booked" | "closed";

export type StoredEnquiry = {
  id: number;
  name: string;
  phone: string;
  /** Empty when it is the same as the phone number. */
  whatsapp: string;
  email: string;
  eventType: string;
  eventDate: string;
  guests: string;
  budget: string;
  location: string;
  message: string;
  locale: string;
  status: EnquiryStatus;
  notes: string;
  createdAt: string;
};

const num = (v: unknown) => (typeof v === "number" ? v : Number(v ?? 0));
const str = (v: unknown) => (v == null ? "" : String(v));

function toEnquiry(r: Row): StoredEnquiry {
  return {
    id: num(r.id),
    name: str(r.name),
    phone: str(r.phone),
    whatsapp: str(r.whatsapp),
    email: str(r.email),
    eventType: str(r.event_type),
    eventDate: str(r.event_date),
    guests: str(r.guests),
    budget: str(r.budget),
    location: str(r.location),
    message: str(r.message),
    locale: str(r.locale),
    status: str(r.status) as EnquiryStatus,
    notes: str(r.notes),
    createdAt: str(r.created_at),
  };
}

/** Called by the website's enquiry form (see app/api/enquiry). */
export async function saveEnquiry(data: EnquiryInput) {
  const db = await getDb();
  await db.execute({
    sql: `INSERT INTO enquiries (name, phone, whatsapp, email, event_type, event_date, guests, budget, location, message, locale)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      data.name,
      data.phone,
      data.whatsapp ?? "",
      data.email ?? "",
      data.eventType,
      data.eventDate ?? "",
      data.guests ?? "",
      data.budget ?? "",
      data.location ?? "",
      data.message ?? "",
      data.locale ?? "en",
    ],
  });
}

export async function listEnquiries(status: EnquiryStatus | "all" = "all", q = "") {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT * FROM enquiries WHERE (:status = 'all' OR status = :status)
          AND (:q = '' OR name LIKE '%' || :q || '%' OR phone LIKE '%' || :q || '%' OR whatsapp LIKE '%' || :q || '%'
            OR location LIKE '%' || :q || '%' OR event_type LIKE '%' || :q || '%' OR message LIKE '%' || :q || '%')
          ORDER BY status = 'new' DESC, id DESC LIMIT 300`,
    args: { status, q: q.trim() },
  });
  return rows.map(toEnquiry);
}

/** Enquiries still being talked about, with an event date in this span. */
export async function listOpenEnquiriesBetween(from: string, to: string) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: "SELECT * FROM enquiries WHERE status IN ('new', 'contacted') AND event_date BETWEEN :from AND :to ORDER BY id",
    args: { from, to },
  });
  return rows.map(toEnquiry);
}

export async function getEnquiry(id: number) {
  const db = await getDb();
  const { rows } = await db.execute({ sql: "SELECT * FROM enquiries WHERE id = ?", args: [id] });
  return rows[0] ? toEnquiry(rows[0]) : null;
}

export async function countEnquiries() {
  const db = await getDb();
  const { rows } = await db.execute("SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status");
  const counts: Record<EnquiryStatus | "all", number> = { all: 0, new: 0, contacted: 0, booked: 0, closed: 0 };
  for (const r of rows) {
    counts[str(r.status) as EnquiryStatus] = num(r.n);
    counts.all += num(r.n);
  }
  return counts;
}

export async function updateEnquiry(id: number, status: EnquiryStatus, notes: string) {
  const db = await getDb();
  await db.execute({ sql: "UPDATE enquiries SET status = ?, notes = ? WHERE id = ?", args: [status, notes, id] });
}
