import type { Client } from "@libsql/client";

/*
 * Database changes since the first version, in order. Each one runs once,
 * in a single transaction, and is noted in schema_migrations.
 *
 * Rules: only add. Never edit a migration that has shipped; add a new one.
 * Everything here keeps existing rows, which all belong to Decorations.
 *
 * Money is stored in paise (₹1 = 100) so sums are exact.
 */

const removable = `deleted_at TEXT, deleted_by TEXT, delete_reason TEXT`;
const stamps = `created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))`;
const business = `business TEXT NOT NULL CHECK (business IN ('decor', 'scaff'))`;

type Column = [table: string, column: string, definition: string];
type Migration = { id: number; name: string; columns?: Column[]; sql?: string[] };

const removableColumns = (table: string): Column[] => [
  [table, "deleted_at", "TEXT"],
  [table, "deleted_by", "TEXT"],
  [table, "delete_reason", "TEXT"],
];

const phoneKey = (column: string) =>
  `substr(replace(replace(replace(replace(${column}, ' ', ''), '-', ''), '+', ''), '.', ''), -10)`;

const migrations: Migration[] = [
  {
    id: 1,
    name: "sample data and WhatsApp number",
    columns: [
      ["items", "sample", "INTEGER NOT NULL DEFAULT 0"],
      ["bookings", "sample", "INTEGER NOT NULL DEFAULT 0"],
      ["enquiries", "sample", "INTEGER NOT NULL DEFAULT 0"],
      ["enquiries", "whatsapp", "TEXT NOT NULL DEFAULT ''"],
    ],
  },
  {
    id: 2,
    name: "two businesses, staff, audit log, billing, scaffolding",
    columns: [
      ["items", "business", "TEXT NOT NULL DEFAULT 'decor'"],
      ["items", "name_ml", "TEXT NOT NULL DEFAULT ''"],
      ["items", "aliases", "TEXT NOT NULL DEFAULT ''"],
      ["items", "damaged_qty", "INTEGER NOT NULL DEFAULT 0 CHECK (damaged_qty >= 0)"],
      ["items", "rate", "INTEGER NOT NULL DEFAULT 0"],
      ...removableColumns("items"),
      ["bookings", "business", "TEXT NOT NULL DEFAULT 'decor'"],
      ["bookings", "customer_id", "INTEGER"],
      ["bookings", "created_by", "TEXT NOT NULL DEFAULT ''"],
      ...removableColumns("bookings"),
      ["enquiries", "business", "TEXT NOT NULL DEFAULT 'decor'"],
      ...removableColumns("enquiries"),
      ["stock_movements", "user_name", "TEXT NOT NULL DEFAULT ''"],
      ["stock_movements", "order_id", "INTEGER"],
      ["stock_movements", "receipt_id", "INTEGER"],
    ],
    sql: [
      `CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
        business TEXT NOT NULL DEFAULT 'both' CHECK (business IN ('decor', 'scaff', 'both')),
        permissions TEXT NOT NULL DEFAULT '[]',
        employee_id INTEGER,
        active INTEGER NOT NULL DEFAULT 1,
        lang TEXT NOT NULL DEFAULT 'en',
        font_size TEXT NOT NULL DEFAULT 'm',
        last_login_at TEXT,
        ${stamps}
      )`,
      `CREATE TABLE sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users (id),
        expires_at INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE INDEX sessions_user ON sessions (user_id)`,
      `CREATE TABLE login_attempts (key TEXT NOT NULL, at INTEGER NOT NULL)`,
      `CREATE INDEX login_attempts_key ON login_attempts (key, at)`,
      `CREATE TABLE op_keys (key TEXT PRIMARY KEY, result TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,

      `CREATE TABLE audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        at TEXT NOT NULL DEFAULT (datetime('now')),
        user_id INTEGER,
        user_name TEXT NOT NULL,
        business TEXT,
        action TEXT NOT NULL,
        record_type TEXT NOT NULL,
        record_id INTEGER,
        label TEXT NOT NULL DEFAULT '',
        before TEXT,
        after TEXT,
        reason TEXT NOT NULL DEFAULT '',
        approved_by TEXT
      )`,
      `CREATE INDEX audit_business ON audit_log (business, id)`,
      `CREATE INDEX audit_record ON audit_log (record_type, record_id)`,
      `CREATE INDEX audit_user ON audit_log (user_id, id)`,
      `CREATE INDEX audit_at ON audit_log (at)`,
      // The log can only grow: the database itself refuses edits and deletions.
      `CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit_log BEGIN SELECT RAISE(ABORT, 'The audit log cannot be changed'); END`,
      `CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit_log BEGIN SELECT RAISE(ABORT, 'The audit log cannot be deleted'); END`,

      `CREATE TABLE approvals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ${business},
        op TEXT NOT NULL,
        record_type TEXT NOT NULL,
        record_id INTEGER,
        label TEXT NOT NULL DEFAULT '',
        payload TEXT NOT NULL,
        before TEXT,
        after TEXT,
        reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
        requested_by INTEGER NOT NULL,
        requested_name TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        decided_name TEXT,
        decided_at TEXT,
        decision_note TEXT NOT NULL DEFAULT ''
      )`,
      `CREATE INDEX approvals_status ON approvals (business, status, id)`,
      `CREATE INDEX approvals_record ON approvals (record_type, record_id, status)`,

      `CREATE TABLE notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ${business},
        user_id INTEGER,
        actor_id INTEGER,
        actor_name TEXT NOT NULL DEFAULT '',
        kind TEXT NOT NULL,
        label TEXT NOT NULL DEFAULT '',
        href TEXT NOT NULL DEFAULT '',
        dedupe TEXT UNIQUE,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE INDEX notifications_business ON notifications (business, id)`,
      `CREATE TABLE notification_seen (
        user_id INTEGER NOT NULL, business TEXT NOT NULL, last_id INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, business)
      )`,

      `CREATE TABLE customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ${business},
        name TEXT NOT NULL,
        name_ml TEXT NOT NULL DEFAULT '',
        aliases TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        ${stamps},
        ${removable}
      )`,
      `CREATE INDEX customers_name ON customers (business, name COLLATE NOCASE)`,
      `CREATE INDEX customers_phone ON customers (business, phone)`,

      `CREATE TABLE orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ${business},
        customer_id INTEGER NOT NULL REFERENCES customers (id),
        site TEXT NOT NULL DEFAULT '',
        start_date TEXT NOT NULL,
        due_date TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'out', 'returned', 'cancelled')),
        notes TEXT NOT NULL DEFAULT '',
        created_by TEXT NOT NULL DEFAULT '',
        ${stamps},
        ${removable}
      )`,
      `CREATE INDEX orders_status ON orders (business, status, due_date)`,
      `CREATE INDEX orders_customer ON orders (customer_id)`,
      `CREATE TABLE order_items (
        order_id INTEGER NOT NULL REFERENCES orders (id),
        item_id INTEGER NOT NULL REFERENCES items (id),
        qty INTEGER NOT NULL CHECK (qty > 0),
        rate INTEGER NOT NULL DEFAULT 0,
        sent INTEGER NOT NULL DEFAULT 0 CHECK (sent >= 0 AND sent <= qty),
        returned INTEGER NOT NULL DEFAULT 0 CHECK (returned >= 0),
        damaged INTEGER NOT NULL DEFAULT 0 CHECK (damaged >= 0),
        missing INTEGER NOT NULL DEFAULT 0 CHECK (missing >= 0),
        PRIMARY KEY (order_id, item_id),
        CHECK (returned + missing <= sent),
        CHECK (damaged <= returned)
      )`,
      `CREATE INDEX order_items_item ON order_items (item_id)`,
      `CREATE TABLE receipts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ${business},
        number INTEGER NOT NULL,
        kind TEXT NOT NULL CHECK (kind IN ('dispatch', 'return')),
        order_id INTEGER NOT NULL REFERENCES orders (id),
        date TEXT NOT NULL,
        vehicle TEXT NOT NULL DEFAULT '',
        note TEXT NOT NULL DEFAULT '',
        created_by TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (business, number)
      )`,
      `CREATE INDEX receipts_order ON receipts (order_id)`,
      `CREATE TABLE receipt_items (
        receipt_id INTEGER NOT NULL REFERENCES receipts (id),
        item_id INTEGER NOT NULL REFERENCES items (id),
        qty INTEGER NOT NULL DEFAULT 0,
        damaged INTEGER NOT NULL DEFAULT 0,
        missing INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (receipt_id, item_id)
      )`,

      `CREATE TABLE invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ${business},
        number INTEGER NOT NULL,
        date TEXT NOT NULL,
        customer_id INTEGER NOT NULL REFERENCES customers (id),
        booking_id INTEGER,
        order_id INTEGER,
        subtotal INTEGER NOT NULL,
        discount INTEGER NOT NULL DEFAULT 0,
        extra INTEGER NOT NULL DEFAULT 0,
        extra_label TEXT NOT NULL DEFAULT '',
        tax_rate REAL NOT NULL DEFAULT 0,
        tax INTEGER NOT NULL DEFAULT 0,
        total INTEGER NOT NULL CHECK (total >= 0),
        paid INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
        notes TEXT NOT NULL DEFAULT '',
        shared_at TEXT,
        shared_by TEXT,
        created_by TEXT NOT NULL DEFAULT '',
        ${stamps},
        ${removable},
        UNIQUE (business, number)
      )`,
      `CREATE INDEX invoices_date ON invoices (business, date)`,
      `CREATE INDEX invoices_customer ON invoices (customer_id)`,
      `CREATE TABLE invoice_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER NOT NULL REFERENCES invoices (id),
        item_id INTEGER,
        description TEXT NOT NULL,
        qty REAL NOT NULL,
        unit TEXT NOT NULL DEFAULT '',
        rate INTEGER NOT NULL,
        amount INTEGER NOT NULL
      )`,
      `CREATE INDEX invoice_items_invoice ON invoice_items (invoice_id)`,
      `CREATE TABLE payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ${business},
        customer_id INTEGER NOT NULL REFERENCES customers (id),
        invoice_id INTEGER,
        date TEXT NOT NULL,
        amount INTEGER NOT NULL CHECK (amount > 0),
        method TEXT NOT NULL CHECK (method IN ('cash', 'upi', 'bank')),
        note TEXT NOT NULL DEFAULT '',
        created_by TEXT NOT NULL DEFAULT '',
        ${stamps},
        ${removable}
      )`,
      `CREATE INDEX payments_date ON payments (business, date)`,
      `CREATE INDEX payments_customer ON payments (customer_id)`,
      `CREATE TABLE cash_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ${business},
        date TEXT NOT NULL,
        direction TEXT NOT NULL CHECK (direction IN ('in', 'out')),
        category TEXT NOT NULL,
        amount INTEGER NOT NULL CHECK (amount > 0),
        method TEXT NOT NULL CHECK (method IN ('cash', 'upi', 'bank')),
        note TEXT NOT NULL DEFAULT '',
        created_by TEXT NOT NULL DEFAULT '',
        ${stamps},
        ${removable}
      )`,
      `CREATE INDEX cash_entries_date ON cash_entries (business, date)`,

      `CREATE TABLE employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        business TEXT NOT NULL CHECK (business IN ('decor', 'scaff', 'both')),
        code TEXT NOT NULL DEFAULT '',
        name TEXT NOT NULL,
        name_ml TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        joined TEXT NOT NULL DEFAULT '',
        daily_wage INTEGER NOT NULL DEFAULT 0,
        notes TEXT NOT NULL DEFAULT '',
        active INTEGER NOT NULL DEFAULT 1,
        ${stamps},
        ${removable}
      )`,
      `CREATE TABLE attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL REFERENCES employees (id),
        ${business},
        date TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('present', 'half', 'absent')),
        check_in TEXT,
        check_out TEXT,
        wage INTEGER NOT NULL DEFAULT 0,
        note TEXT NOT NULL DEFAULT '',
        ${stamps},
        UNIQUE (employee_id, date)
      )`,
      `CREATE INDEX attendance_date ON attendance (business, date)`,
      `CREATE TABLE wage_payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL REFERENCES employees (id),
        ${business},
        work_date TEXT NOT NULL,
        pay_date TEXT NOT NULL,
        amount INTEGER NOT NULL CHECK (amount > 0),
        method TEXT NOT NULL CHECK (method IN ('cash', 'upi', 'bank')),
        note TEXT NOT NULL DEFAULT '',
        created_by TEXT NOT NULL DEFAULT '',
        ${stamps},
        ${removable}
      )`,
      `CREATE INDEX wage_payments_date ON wage_payments (business, pay_date)`,
      `CREATE INDEX wage_payments_employee ON wage_payments (employee_id, work_date)`,

      // Small pictures: employee photos and the logos printed on bills.
      `CREATE TABLE pictures (
        kind TEXT NOT NULL, ref TEXT NOT NULL, data BLOB NOT NULL, type TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y%m%d%H%M%f', 'now')), PRIMARY KEY (kind, ref)
      )`,
      `CREATE TABLE settings (business TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (business, key))`,
      `CREATE TABLE backups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kind TEXT NOT NULL,
        size INTEGER NOT NULL,
        rows INTEGER NOT NULL,
        data BLOB NOT NULL,
        created_by TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,

      `CREATE INDEX items_business ON items (business, archived, name COLLATE NOCASE)`,
      `CREATE INDEX bookings_customer ON bookings (customer_id)`,
      `CREATE INDEX enquiries_business ON enquiries (business, status)`,
      `CREATE INDEX stock_movements_order ON stock_movements (order_id)`,

      // Customers from the bookings already made: one per phone number, or per name when there's no number.
      `INSERT INTO customers (business, name, phone, created_at)
        SELECT 'decor', trim(client_name), max(client_phone), min(created_at) FROM bookings
        WHERE sample = 0 AND trim(client_name) != ''
        GROUP BY CASE WHEN trim(client_phone) != '' THEN ${phoneKey("client_phone")} ELSE lower(trim(client_name)) END`,
      `UPDATE bookings SET customer_id = (
          SELECT c.id FROM customers c WHERE
            (trim(bookings.client_phone) != '' AND ${phoneKey("c.phone")} = ${phoneKey("bookings.client_phone")})
            OR (trim(bookings.client_phone) = '' AND c.phone = '' AND lower(c.name) = lower(trim(bookings.client_name)))
          ORDER BY c.id LIMIT 1)
        WHERE sample = 0 AND trim(client_name) != ''`,
    ],
  },
  {
    id: 3,
    name: "sample records for both businesses, last business used",
    columns: [
      ["customers", "sample", "INTEGER NOT NULL DEFAULT 0"],
      ["orders", "sample", "INTEGER NOT NULL DEFAULT 0"],
      ["employees", "sample", "INTEGER NOT NULL DEFAULT 0"],
      ["users", "last_business", "TEXT"],
    ],
  },
  {
    id: 4,
    name: "items keep the order of the imported list",
    columns: [["items", "position", "INTEGER NOT NULL DEFAULT 0"]],
  },
];

export async function migrate(client: Client) {
  await client.execute(
    "CREATE TABLE IF NOT EXISTS schema_migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at TEXT NOT NULL DEFAULT (datetime('now')))",
  );
  const done = new Set((await client.execute("SELECT id FROM schema_migrations")).rows.map((r) => Number(r.id)));
  for (const migration of migrations) {
    if (done.has(migration.id)) continue;
    const tx = await client.transaction("write");
    try {
      // Another server may have started at the same moment and done it already.
      const again = await tx.execute({ sql: "SELECT 1 FROM schema_migrations WHERE id = ?", args: [migration.id] });
      if (again.rows.length) continue;
      for (const [table, column, definition] of migration.columns ?? []) {
        const { rows } = await tx.execute(`PRAGMA table_info(${table})`);
        if (!rows.some((r) => r.name === column)) await tx.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
      }
      if (migration.sql?.length) await tx.batch(migration.sql);
      await tx.execute({ sql: "INSERT INTO schema_migrations (id, name) VALUES (?, ?)", args: [migration.id, migration.name] });
      await tx.commit();
    } finally {
      tx.close();
    }
  }
}
