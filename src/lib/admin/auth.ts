import "server-only";
import { timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminPassword, verifySessionToken } from "@/lib/admin/session";

/** Every admin page and action starts with this; it signs out invalid sessions. */
export async function requireAdmin() {
  const store = await cookies();
  if (!(await verifySessionToken(store.get(ADMIN_COOKIE)?.value))) redirect("/admin/login");
}

export function passwordMatches(input: string) {
  const password = adminPassword();
  if (!password) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(password).digest();
  return timingSafeEqual(a, b);
}

// Slows down password guessing: 8 attempts per 15 minutes per address.
const attempts = new Map<string, number[]>();

export function tooManyAttempts(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 15 * 60 * 1000);
  attempts.set(ip, recent);
  if (attempts.size > 2000) attempts.clear();
  return recent.length >= 8;
}

export function recordFailedAttempt(ip: string) {
  attempts.set(ip, [...(attempts.get(ip) ?? []), Date.now()]);
}
