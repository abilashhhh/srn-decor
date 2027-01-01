import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Row } from "@libsql/client";
import { getDb, isDatabaseConfigured, withTx } from "@/lib/db/client";
import { isLang, makeT, Problem, type Lang } from "@/lib/admin/i18n";
import { can, canUse, isBiz, isPermission, type Biz, type FontSize, type Permission, type User } from "@/lib/admin/permissions";
import { checkPassword, hashPassword } from "@/lib/admin/password";
import { ADMIN_COOKIE } from "@/lib/admin/cookie";

/*
 * Signing in. Each person has their own account; a session is a random token
 * in a cookie that scripts can't read, and only its hash is stored. Sessions
 * are checked against the database on every request, so switching an account
 * off or changing its password takes effect at once.
 */

const SESSION_DAYS = 14;
const BIZ_COOKIE = "srn-biz";
const PREFS_COOKIE = "srn-prefs";
const DEV_PASSWORD = "srn-admin";

const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));

/** The password from the hosting settings: it creates the first admin account. */
export function setupPassword() {
  return process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === "production" ? null : DEV_PASSWORD);
}

export function toUser(r: Row): User {
  let list: unknown = [];
  try {
    list = JSON.parse(String(r.permissions));
  } catch {}
  return {
    id: Number(r.id),
    name: String(r.name),
    username: String(r.username),
    role: r.role === "admin" ? "admin" : "staff",
    business: isBiz(r.business) ? r.business : "both",
    permissions: Array.isArray(list) ? list.filter(isPermission) : [],
    lang: isLang(r.lang) ? r.lang : "en",
    fontSize: (["s", "m", "l", "xl"].includes(String(r.font_size)) ? r.font_size : "m") as FontSize,
    lastBusiness: isBiz(r.last_business) ? r.last_business : null,
  };
}

/** The signed-in person, or null. */
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || !isDatabaseConfigured()) return null;
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? AND u.active = 1`,
    args: [sha(token), Date.now()],
  });
  return rows[0] ? toUser(rows[0]) : null;
});

/** The business on screen: the last one chosen, if this person may use it. */
export async function currentBiz(user: User): Promise<Biz> {
  // Kept on the account, so another phone or a new sign-in opens the same one.
  const chosen = user.lastBusiness ?? (await cookies()).get(BIZ_COOKIE)?.value;
  if (isBiz(chosen) && canUse(user, chosen)) return chosen;
  return user.business === "scaff" && user.role !== "admin" ? "scaff" : "decor";
}

/**
 * Every admin page starts with this. It sends people without a session to the
 * sign-in page, and people without the permission back to the dashboard.
 */
export async function requirePage(need?: Permission | "admin", only?: Biz) {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  const biz = await currentBiz(user);
  if ((need && !can(user, need)) || (only && biz !== only)) redirect("/admin");
  return { user, biz, t: makeT(user.lang), lang: user.lang, can: (p: Permission | "admin") => can(user, p) };
}

/** The same check for files (photos, PDFs, exports): null means refuse. */
export async function fileAccess(need?: Permission | "admin") {
  const user = await currentUser();
  if (!user || (need && !can(user, need))) return null;
  return { user, biz: await currentBiz(user), t: makeT(user.lang), lang: user.lang };
}

/** Language and text size before anyone has signed in. */
export async function screenPrefs(): Promise<{ lang: Lang; fontSize: FontSize }> {
  const [lang, size] = ((await cookies()).get(PREFS_COOKIE)?.value ?? "").split(".");
  return { lang: isLang(lang) ? lang : "en", fontSize: (["s", "m", "l", "xl"].includes(size) ? size : "m") as FontSize };
}

const cookieOptions = (days: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/admin",
  maxAge: days * 24 * 60 * 60,
});

export async function setPrefsCookie(lang: Lang, fontSize: FontSize) {
  (await cookies()).set(PREFS_COOKIE, `${lang}.${fontSize}`, cookieOptions(365));
}

export async function saveBusiness(user: User, biz: Biz) {
  await (await getDb()).execute({ sql: "UPDATE users SET last_business = ? WHERE id = ?", args: [biz, user.id] });
}

/* ------------------------------------------------------------------ */

const WINDOW = 15 * 60 * 1000;

/** True until the first account exists; the setup password then creates it. */
export async function needsSetup() {
  if (!isDatabaseConfigured()) return false;
  const { rows } = await (await getDb()).execute("SELECT 1 FROM users WHERE role = 'admin' AND active = 1 LIMIT 1");
  return rows.length === 0;
}

export async function signIn(username: string, password: string) {
  const name = username.trim().slice(0, 40).toLowerCase() || "admin";
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const keys = [`ip:${ip}`, `user:${name}`];
  const db = await getDb();
  const recent = await db.execute({
    sql: "SELECT key, COUNT(*) AS n FROM login_attempts WHERE key IN (?, ?) AND at > ? GROUP BY key",
    args: [...keys, Date.now() - WINDOW],
  });
  // Per person and per connection, so guessing many names from one place is slowed down too.
  if (recent.rows.some((r) => Number(r.n) >= (String(r.key).startsWith("ip:") ? 20 : 8))) {
    throw new Problem("Too many attempts. Please wait 15 minutes and try again.");
  }

  const found = (await db.execute({ sql: "SELECT * FROM users WHERE username = ? AND active = 1", args: [name] })).rows[0];
  let ok = await checkPassword(password, found ? String(found.password_hash) : null);
  let userId = found ? Number(found.id) : 0;

  const setup = setupPassword();
  if (!ok && setup && name === "admin" && same(password, setup) && (await needsSetup())) {
    const hash = await hashPassword(password);
    userId = await withTx(async (tx) => {
      const { rows } = await tx.execute("SELECT 1 FROM users WHERE role = 'admin' AND active = 1 LIMIT 1");
      if (rows.length) throw new Problem("That username or password isn't right.");
      const made = await tx.execute({
        sql: `INSERT INTO users (name, username, password_hash, role, business) VALUES ('Main Admin', 'admin', ?, 'admin', 'both')
              ON CONFLICT (username) DO UPDATE SET password_hash = excluded.password_hash, role = 'admin', active = 1 RETURNING id`,
        args: [hash],
      });
      return Number(made.rows[0].id);
    });
    ok = true;
  }
  // Locked out of every admin account? See "Forgotten admin password" in the README.
  const recovery = process.env.ADMIN_RECOVERY_PASSWORD;
  if (!ok && recovery && recovery.length >= 10 && found?.role === "admin" && same(password, recovery)) {
    await db.execute({ sql: "UPDATE users SET password_hash = ? WHERE id = ?", args: [await hashPassword(password), userId] });
    ok = true;
  }

  if (!ok) {
    await db.batch(
      [
        ...keys.map((key) => ({ sql: "INSERT INTO login_attempts (key, at) VALUES (?, ?)", args: [key, Date.now()] })),
        { sql: "DELETE FROM login_attempts WHERE at < ?", args: [Date.now() - WINDOW] },
        {
          sql: "INSERT INTO audit_log (user_id, user_name, action, record_type, label) VALUES (?, ?, 'login.failed', 'user', ?)",
          args: [userId || null, name, name],
        },
      ],
      "write",
    );
    throw new Problem("That username or password isn't right.");
  }

  const token = randomBytes(32).toString("base64url");
  const user = toUser((await db.execute({ sql: "SELECT * FROM users WHERE id = ?", args: [userId] })).rows[0]);
  await db.batch(
    [
      { sql: "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)", args: [sha(token), userId, Date.now() + SESSION_DAYS * 864e5] },
      { sql: "DELETE FROM sessions WHERE expires_at < ?", args: [Date.now()] },
      { sql: "DELETE FROM login_attempts WHERE key = ?", args: [`user:${name}`] },
      { sql: "UPDATE users SET last_login_at = datetime('now') WHERE id = ?", args: [userId] },
      {
        sql: "INSERT INTO audit_log (user_id, user_name, action, record_type, record_id, label) VALUES (?, ?, 'login', 'user', ?, ?)",
        args: [userId, user.name, userId, user.username],
      },
    ],
    "write",
  );
  (await cookies()).set(ADMIN_COOKIE, token, cookieOptions(SESSION_DAYS));
  await setPrefsCookie(user.lang, user.fontSize);
}

export async function signOut() {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  const user = await currentUser();
  if (token && isDatabaseConfigured()) {
    const db = await getDb();
    await db.execute({ sql: "DELETE FROM sessions WHERE token_hash = ?", args: [sha(token)] });
    if (user) {
      await db.execute({
        sql: "INSERT INTO audit_log (user_id, user_name, action, record_type, record_id, label) VALUES (?, ?, 'logout', 'user', ?, ?)",
        args: [user.id, user.name, user.id, user.username],
      });
    }
  }
  store.delete({ name: ADMIN_COOKIE, path: "/admin" });
}
