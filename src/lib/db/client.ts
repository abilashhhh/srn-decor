import "server-only";
import { createClient, type Client, type Transaction } from "@libsql/client";
import { migrate } from "@/lib/db/migrations";

/*
 * Database for the admin portal (inventory, bookings, billing, staff…).
 *
 *  - Development: a local SQLite file, data/srn.db — nothing to set up.
 *  - Production:  a hosted libSQL database (Turso). Set TURSO_DATABASE_URL
 *    and TURSO_AUTH_TOKEN. Serverless hosts such as Vercel cannot keep a
 *    local file, so the admin portal needs this before going live.
 */

/** The first version of the database. Everything added since is in migrations.ts. */
const schema = [
  `CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    unit TEXT NOT NULL DEFAULT 'pcs',
    total_qty INTEGER NOT NULL DEFAULT 0 CHECK (total_qty >= 0),
    repair_qty INTEGER NOT NULL DEFAULT 0 CHECK (repair_qty >= 0),
    min_qty INTEGER NOT NULL DEFAULT 0 CHECK (min_qty >= 0),
    location TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    archived INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS items_name ON items (name COLLATE NOCASE)`,
  `CREATE TABLE IF NOT EXISTS item_images (
    item_id INTEGER PRIMARY KEY REFERENCES items (id) ON DELETE CASCADE,
    data BLOB NOT NULL,
    type TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y%m%d%H%M%f', 'now'))
  )`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    client_name TEXT NOT NULL DEFAULT '',
    client_phone TEXT NOT NULL DEFAULT '',
    venue TEXT NOT NULL DEFAULT '',
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'out', 'returned', 'cancelled')),
    notes TEXT NOT NULL DEFAULT '',
    enquiry_id INTEGER,
    dispatched_at TEXT,
    returned_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS bookings_dates ON bookings (status, start_date, end_date)`,
  `CREATE TABLE IF NOT EXISTS booking_items (
    booking_id INTEGER NOT NULL REFERENCES bookings (id) ON DELETE CASCADE,
    item_id INTEGER NOT NULL REFERENCES items (id),
    qty INTEGER NOT NULL CHECK (qty > 0),
    returned_qty INTEGER,
    damaged_qty INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (booking_id, item_id)
  )`,
  `CREATE INDEX IF NOT EXISTS booking_items_item ON booking_items (item_id)`,
  `CREATE TABLE IF NOT EXISTS stock_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL REFERENCES items (id),
    kind TEXT NOT NULL,
    qty INTEGER NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    booking_id INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS stock_movements_item ON stock_movements (item_id, id)`,
  `CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    event_type TEXT NOT NULL DEFAULT '',
    event_date TEXT NOT NULL DEFAULT '',
    guests TEXT NOT NULL DEFAULT '',
    budget TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    locale TEXT NOT NULL DEFAULT 'en',
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'booked', 'closed')),
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];

/** True when a database is available: always locally, and in production once Turso is configured. */
export function isDatabaseConfigured() {
  return Boolean(process.env.TURSO_DATABASE_URL) || process.env.NODE_ENV !== "production";
}

const globalForDb = globalThis as unknown as { srnDb?: Promise<Client> };

async function connect() {
  const url = process.env.TURSO_DATABASE_URL || "file:data/srn.db";
  if (url.startsWith("file:")) {
    // A local file (development, or a server with its own disk): make sure its folder exists.
    const [{ mkdir }, { dirname }] = await Promise.all([import("node:fs/promises"), import("node:path")]);
    await mkdir(dirname(url.slice("file:".length)), { recursive: true });
  }
  const client: Client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  await client.execute("PRAGMA foreign_keys = ON");
  // Lets people keep reading while someone saves (the hosted database already works this way).
  if (url.startsWith("file:")) await client.execute("PRAGMA journal_mode = WAL");
  await client.batch(schema, "write");
  await migrate(client);
  return client;
}

/** The shared database connection, with tables created on first use. */
export function getDb() {
  if (!isDatabaseConfigured()) throw new Error("Database is not configured (set TURSO_DATABASE_URL).");
  globalForDb.srnDb ??= connect().catch((error) => {
    globalForDb.srnDb = undefined;
    throw error;
  });
  return globalForDb.srnDb;
}

/* ------------------------------------------------------------------ */
/*  Saving                                                             */
/* ------------------------------------------------------------------ */

const isBusy = (error: unknown) => /SQLITE_BUSY|database is locked/i.test(String((error as Error)?.message ?? error));

// A local file allows one writer at a time, so saves wait their turn here.
let localQueue: Promise<unknown> = Promise.resolve();

async function attempt<T>(work: (tx: Transaction) => Promise<T>): Promise<T> {
  const db = await getDb();
  for (let tries = 0; ; tries++) {
    try {
      const tx = await db.transaction("write");
      try {
        const result = await work(tx);
        await tx.commit();
        return result;
      } finally {
        tx.close(); // undoes everything unless it was committed
      }
    } catch (error) {
      if (!isBusy(error) || tries >= 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, 80 * 2 ** tries + Math.random() * 80));
    }
  }
}

/**
 * Runs `work` in one write transaction: all of it is saved, or none of it.
 * Only one write runs at a time, so two people can't take the same stock.
 */
export function withTx<T>(work: (tx: Transaction) => Promise<T>): Promise<T> {
  const url = process.env.TURSO_DATABASE_URL || "file:";
  if (!url.startsWith("file:")) return attempt(work);
  const run = localQueue.then(() => attempt(work));
  localQueue = run.catch(() => undefined);
  return run;
}
