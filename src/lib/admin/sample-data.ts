import "server-only";
import type { Transaction } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import { addDays, today } from "@/lib/dates";
import { unsplash } from "@/lib/utils";

/*
 * Example stock, bookings and enquiries so the admin portal can be tried
 * out straight away. Every row is marked `sample = 1`, so "Remove sample
 * data" clears exactly these and nothing you've added yourself.
 */

type SampleItem = {
  name: string;
  category: string;
  unit: string;
  total: number;
  repair?: number;
  min: number;
  location: string;
  notes?: string;
  /** Unsplash photo id for the item's picture. */
  photo?: string;
};

const items: SampleItem[] = [
  { name: "White chiavari chair", category: "Furniture", unit: "pcs", total: 200, repair: 5, min: 50, location: "Godown A" },
  { name: "Gold chiavari chair", category: "Furniture", unit: "pcs", total: 120, min: 40, location: "Godown A" },
  { name: "Round banquet table (6 ft)", category: "Furniture", unit: "pcs", total: 40, min: 10, location: "Godown A", photo: "1772127822514-682aeffcc0d3" },
  { name: "Royal sofa set (maroon & gold)", category: "Furniture", unit: "sets", total: 4, min: 1, location: "Godown B" },
  { name: "Bride & groom throne chairs", category: "Furniture", unit: "pairs", total: 3, repair: 1, min: 2, location: "Godown B", notes: "One pair needs re-upholstering." },
  { name: "Brass nilavilakku (5 ft)", category: "Traditional", unit: "pcs", total: 12, min: 4, location: "Store room", notes: "Polish before each event." },
  { name: "Brass nilavilakku (3 ft)", category: "Traditional", unit: "pcs", total: 20, min: 6, location: "Store room" },
  { name: "Kuthuvilakku", category: "Traditional", unit: "pcs", total: 15, min: 5, location: "Store room" },
  { name: "Uruli (large)", category: "Traditional", unit: "pcs", total: 6, min: 2, location: "Store room" },
  { name: "Para & nazhi set", category: "Traditional", unit: "sets", total: 8, min: 2, location: "Store room" },
  { name: "Clay diyas", category: "Traditional", unit: "boxes of 50", total: 30, min: 10, location: "Store room", photo: "1577083753695-e010191bacb5" },
  { name: "Ivory satin drape (20 ft)", category: "Drapes & fabric", unit: "pcs", total: 60, repair: 4, min: 20, location: "Rack 2", photo: "1772127822525-7eda37383b9f" },
  { name: "Kasavu-border drape (20 ft)", category: "Drapes & fabric", unit: "pcs", total: 40, min: 15, location: "Rack 2" },
  { name: "Pink chiffon drape (15 ft)", category: "Drapes & fabric", unit: "pcs", total: 50, min: 15, location: "Rack 3" },
  { name: "Gold sequin backdrop panel", category: "Drapes & fabric", unit: "sets", total: 8, min: 2, location: "Rack 3", photo: "1744805624954-a6686543c3ff" },
  { name: "Artificial marigold garland (6 ft)", category: "Florals", unit: "strands", total: 300, min: 100, location: "Flower room", photo: "1789971649652-ae5dfeeaa7b4" },
  { name: "Artificial jasmine string (6 ft)", category: "Florals", unit: "strands", total: 200, min: 80, location: "Flower room" },
  { name: "Gold flower stand", category: "Florals", unit: "pcs", total: 30, min: 10, location: "Flower room" },
  { name: "Warm white fairy lights (10 m)", category: "Lighting", unit: "strings", total: 120, min: 40, location: "Lighting cage" },
  { name: "LED par light", category: "Lighting", unit: "pcs", total: 48, repair: 3, min: 12, location: "Lighting cage", photo: "1470229722913-7c0e2dbbafd3" },
  { name: "Moving head light", category: "Lighting", unit: "pcs", total: 8, min: 2, location: "Lighting cage", photo: "1514525253161-7a46d19cd819" },
  { name: "Crystal chandelier", category: "Lighting", unit: "pcs", total: 6, min: 2, location: "Godown B", photo: "1761472606347-bfebc5a3e546" },
  { name: "Kerala mandapam frame", category: "Stage & props", unit: "sets", total: 2, min: 1, location: "Yard", photo: "1587271636175-90d58cdad458" },
  { name: "Floral arch frame", category: "Stage & props", unit: "pcs", total: 4, min: 1, location: "Yard", photo: "1756190564669-215843660e93" },
  { name: "Stage platform (8 × 4 ft)", category: "Stage & props", unit: "pcs", total: 30, min: 10, location: "Yard" },
  { name: "Welcome board easel", category: "Stage & props", unit: "pcs", total: 10, min: 3, location: "Store room" },
  { name: "LED marquee letters — BABY", category: "Party & balloons", unit: "sets", total: 2, min: 1, location: "Godown B", photo: "1768776183122-95c7d3adbf3e" },
  { name: "LED number set (0–9)", category: "Party & balloons", unit: "sets", total: 1, min: 1, location: "Godown B", photo: "1758870041148-31d28fdf34d9" },
  { name: "Balloon arch frame", category: "Party & balloons", unit: "pcs", total: 6, min: 2, location: "Godown B", photo: "1741969494307-55394e3e4071" },
  { name: "PA speaker (pair)", category: "Sound", unit: "pairs", total: 6, min: 2, location: "Lighting cage" },
  { name: "Wireless microphone", category: "Sound", unit: "pcs", total: 8, min: 3, location: "Lighting cage" },
];

type SampleBooking = {
  title: string;
  client: string;
  phone: string;
  venue: string;
  /** Days from today. */
  start: number;
  end: number;
  status: "reserved" | "out" | "returned" | "cancelled";
  notes?: string;
  lines: [itemName: string, qty: number][];
  enquiry?: string;
};

const bookings: SampleBooking[] = [
  {
    title: "Lakshmi & Arun — wedding",
    client: "Lakshmi Nair",
    phone: "9846012345",
    venue: "Sree Krishna Auditorium, Ottapalam",
    start: -1,
    end: 1,
    status: "out",
    notes: "Kerala theme. Mandapam setup starts at 5 am on the day.",
    lines: [["White chiavari chair", 150], ["Round banquet table (6 ft)", 20], ["Brass nilavilakku (5 ft)", 4], ["Kerala mandapam frame", 1], ["Ivory satin drape (20 ft)", 30], ["Artificial jasmine string (6 ft)", 80], ["Warm white fairy lights (10 m)", 40]],
  },
  {
    title: "Aadhya's 1st birthday",
    client: "Vivek Menon",
    phone: "9745098765",
    venue: "Home, Olavakkode",
    start: -4,
    end: -2,
    status: "out",
    notes: "Pink & gold theme.",
    lines: [["Balloon arch frame", 2], ["LED number set (0–9)", 1], ["Pink chiffon drape (15 ft)", 10]],
  },
  {
    title: "Sreya — Haldi",
    client: "Sreya Nair",
    phone: "9633012345",
    venue: "Family home, Chittur",
    start: 3,
    end: 3,
    status: "reserved",
    lines: [["Artificial marigold garland (6 ft)", 120], ["Artificial jasmine string (6 ft)", 60], ["Gold flower stand", 10], ["Pink chiffon drape (15 ft)", 20], ["Royal sofa set (maroon & gold)", 1]],
    enquiry: "Sreya Nair",
  },
  {
    title: "KSEB annual meet",
    client: "Office of the Executive Engineer",
    phone: "04912505555",
    venue: "Town Hall, Palakkad",
    start: 6,
    end: 7,
    status: "reserved",
    notes: "Branding backdrop supplied by client.",
    lines: [["Stage platform (8 × 4 ft)", 20], ["LED par light", 24], ["Moving head light", 4], ["PA speaker (pair)", 4], ["Wireless microphone", 6], ["Gold chiavari chair", 100]],
  },
  {
    title: "Gruhapravesham — Alathur",
    client: "Ramesh Menon",
    phone: "9447123456",
    venue: "New house, Alathur",
    start: 10,
    end: 10,
    status: "reserved",
    lines: [["Kuthuvilakku", 6], ["Uruli (large)", 2], ["Para & nazhi set", 2], ["Artificial marigold garland (6 ft)", 60], ["Clay diyas", 4]],
  },
  {
    title: "Reception — Thrissur",
    client: "Anjali & Vishnu",
    phone: "9895011223",
    venue: "Lulu Convention Centre, Thrissur",
    start: 14,
    end: 15,
    status: "reserved",
    lines: [["Gold chiavari chair", 120], ["Crystal chandelier", 4], ["Gold sequin backdrop panel", 2], ["Bride & groom throne chairs", 1], ["Warm white fairy lights (10 m)", 60]],
  },
  {
    title: "Engagement — Shoranur",
    client: "Faisal P.",
    phone: "9567011223",
    venue: "Riverside Hall, Shoranur",
    start: 8,
    end: 8,
    status: "cancelled",
    lines: [["Floral arch frame", 1], ["White chiavari chair", 80]],
  },
  {
    title: "Onam celebration — Kanjikode office",
    client: "HR team, Kanjikode unit",
    phone: "04912566000",
    venue: "Kanjikode Industrial Area",
    start: -20,
    end: -19,
    status: "returned",
    lines: [["Artificial jasmine string (6 ft)", 40], ["Artificial marigold garland (6 ft)", 80], ["Brass nilavilakku (3 ft)", 4], ["Uruli (large)", 1]],
  },
];

const enquiries = [
  { name: "Nimisha Krishnan", phone: "9847011223", email: "nimisha@example.com", eventType: "Wedding Decor", date: 45, guests: "600 – 1000", budget: "₹3,00,000+", location: "Kalpathy, Palakkad", message: "Looking for a traditional Kerala mandapam with jasmine and brass lamps.", locale: "en", status: "new", notes: "", daysAgo: 0 },
  { name: "അരുൺ കുമാർ", phone: "9562233445", email: "", eventType: "ജന്മദിന & തീം പാർട്ടികൾ", date: 12, guests: "50 – 150", budget: "₹25,000 – ₹75,000", location: "മലമ്പുഴ", message: "മകളുടെ ഒന്നാം പിറന്നാൾ — പിങ്ക് & ഗോൾഡ് തീം വേണം.", locale: "ml", status: "new", notes: "", daysAgo: 1 },
  { name: "Ramesh Menon", phone: "9447123456", email: "", eventType: "Traditional & Festival Décor", date: 10, guests: "150 – 300", budget: "₹25,000 – ₹75,000", location: "Alathur", message: "Gruhapravesham for our new house.", locale: "en", status: "booked", notes: "Booked — lamps and uruli confirmed.", daysAgo: 9 },
  { name: "Sreya Nair", phone: "9633012345", email: "sreya@example.com", eventType: "Haldi & Mehendi", date: 3, guests: "50 – 150", budget: "₹25,000 – ₹75,000", location: "Chittur", message: "Marigold Haldi at home, with a swing if possible.", locale: "en", status: "booked", notes: "Advance paid.", daysAgo: 12 },
  { name: "Office of the Executive Engineer", phone: "04912505555", email: "", eventType: "Meetings & Functions", date: 6, guests: "300 – 600", budget: "₹75,000 – ₹1,50,000", location: "Town Hall, Palakkad", message: "Stage, lights and sound for our annual meet.", locale: "en", status: "contacted", notes: "Sent quote on WhatsApp — waiting for approval.", daysAgo: 5 },
  { name: "Faisal P.", phone: "9567011223", email: "", eventType: "Engagement & Reception", date: 8, guests: "150 – 300", budget: "Not sure yet", location: "Shoranur", message: "", locale: "en", status: "closed", notes: "Went with another decorator.", daysAgo: 18 },
] as const;

/** SQLite timestamp for `daysAgo` days ago, at `hour` (UTC). */
function stamp(date: string, hour = 6) {
  return `${date} ${String(hour).padStart(2, "0")}:30:00`;
}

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

export async function hasSampleData() {
  const db = await getDb();
  const { rows } = await db.execute(
    "SELECT (SELECT COUNT(*) FROM items WHERE sample = 1) + (SELECT COUNT(*) FROM bookings WHERE sample = 1) + (SELECT COUNT(*) FROM enquiries WHERE sample = 1) AS n",
  );
  return Number(rows[0]?.n ?? 0) > 0;
}

async function log(tx: Transaction, itemId: number, kind: string, qty: number, at: string, bookingId: number | null = null, note = "") {
  await tx.execute({
    sql: "INSERT INTO stock_movements (item_id, kind, qty, note, booking_id, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    args: [itemId, kind, qty, note, bookingId, at],
  });
}

export async function loadSampleData() {
  if (await hasSampleData()) return;
  const db = await getDb();
  const date = today();
  // Photos are downloaded first (outside the transaction); any that fail are simply skipped.
  const photos = new Map(
    await Promise.all(items.filter((i) => i.photo).map(async (i) => [i.name, await fetchPhoto(i.photo!)] as const)),
  );

  const tx = await db.transaction("write");
  try {
    const ids = new Map<string, number>();
    const added = stamp(addDays(date, -30), 5);
    for (const item of items) {
      const result = await tx.execute({
        sql: `INSERT INTO items (name, category, unit, total_qty, repair_qty, min_qty, location, notes, sample, created_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        args: [item.name, item.category, item.unit, item.total, item.repair ?? 0, item.min, item.location, item.notes ?? "", added, added],
      });
      const id = Number(result.lastInsertRowid);
      ids.set(item.name, id);
      await log(tx, id, "created", item.total, added, null, "Sample data");
      if (item.repair) await log(tx, id, "damaged", item.repair, stamp(addDays(date, -6), 9), null, "Found damaged in stock check");
      const photo = photos.get(item.name);
      if (photo) {
        await tx.execute({
          sql: "INSERT INTO item_images (item_id, data, type) VALUES (?, ?, ?)",
          args: [id, photo.data, photo.type],
        });
      }
    }

    const enquiryIds = new Map<string, number>();
    for (const e of enquiries) {
      const result = await tx.execute({
        sql: `INSERT INTO enquiries (name, phone, email, event_type, event_date, guests, budget, location, message, locale, status, notes, sample, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        args: [e.name, e.phone, e.email, e.eventType, addDays(date, e.date), e.guests, e.budget, e.location, e.message, e.locale, e.status, e.notes, stamp(addDays(date, -e.daysAgo), 4 + e.daysAgo % 8)],
      });
      enquiryIds.set(e.name, Number(result.lastInsertRowid));
    }

    for (const b of bookings) {
      const start = addDays(date, b.start);
      const end = addDays(date, b.end);
      const created = stamp(addDays(date, Math.min(b.start, 0) - 10), 7);
      const dispatched = b.status === "out" || b.status === "returned" ? stamp(addDays(start, -1), 11) : null;
      const returned = b.status === "returned" ? stamp(addDays(end, 1), 8) : null;
      const result = await tx.execute({
        sql: `INSERT INTO bookings (title, client_name, client_phone, venue, start_date, end_date, status, notes, enquiry_id,
                dispatched_at, returned_at, sample, created_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        args: [b.title, b.client, b.phone, b.venue, start, end, b.status, b.notes ?? "", b.enquiry ? enquiryIds.get(b.enquiry) ?? null : null, dispatched, returned, created, created],
      });
      const bookingId = Number(result.lastInsertRowid);
      for (const [name, qty] of b.lines) {
        const itemId = ids.get(name)!;
        await tx.execute({
          sql: "INSERT INTO booking_items (booking_id, item_id, qty, returned_qty) VALUES (?, ?, ?, ?)",
          args: [bookingId, itemId, qty, b.status === "returned" ? qty : null],
        });
        if (dispatched) await log(tx, itemId, "dispatch", -qty, dispatched, bookingId);
        if (returned) await log(tx, itemId, "return", qty, returned, bookingId);
      }
    }

    await tx.commit();
  } finally {
    tx.close();
  }
}

/** Deletes every sample row. Refuses if one of your own bookings uses a sample item. */
export async function removeSampleData() {
  const db = await getDb();
  const tx = await db.transaction("write");
  try {
    const { rows } = await tx.execute(
      `SELECT COUNT(*) AS n FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id
       WHERE b.sample = 0 AND bi.item_id IN (SELECT id FROM items WHERE sample = 1)`,
    );
    if (Number(rows[0]?.n ?? 0) > 0) {
      return "Some of your own bookings use sample items. Remove those items from the bookings first.";
    }
    await tx.batch([
      "DELETE FROM booking_items WHERE booking_id IN (SELECT id FROM bookings WHERE sample = 1)",
      "DELETE FROM bookings WHERE sample = 1",
      "DELETE FROM stock_movements WHERE item_id IN (SELECT id FROM items WHERE sample = 1)",
      "DELETE FROM item_images WHERE item_id IN (SELECT id FROM items WHERE sample = 1)",
      "DELETE FROM items WHERE sample = 1",
      "DELETE FROM enquiries WHERE sample = 1",
    ]);
    await tx.commit();
    return null;
  } finally {
    tx.close();
  }
}
