/**
 * Admin session tokens, signed with HMAC-SHA256.
 * Uses Web Crypto only, so it runs in both the proxy and server code.
 *
 * Changing ADMIN_PASSWORD (or ADMIN_SESSION_SECRET) signs everyone out.
 */

export const ADMIN_COOKIE = "srn-admin";
export const SESSION_DAYS = 14;

/** Only for local development, when ADMIN_PASSWORD isn't set. */
export const DEV_PASSWORD = "srn-admin";

export function adminPassword() {
  const password = process.env.ADMIN_PASSWORD;
  if (password) return password;
  return process.env.NODE_ENV === "production" ? null : DEV_PASSWORD;
}

const encoder = new TextEncoder();

async function key() {
  const password = adminPassword();
  if (!password) return null;
  const secret = process.env.ADMIN_SESSION_SECRET || `srn-admin-session:${password}`;
  const material = await crypto.subtle.digest("SHA-256", encoder.encode(secret));
  return crypto.subtle.importKey("raw", material, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

function toBase64Url(bytes: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const bin = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export async function createSessionToken() {
  const k = await key();
  if (!k) throw new Error("Admin is not configured.");
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `v1.${expires}`;
  const signature = await crypto.subtle.sign("HMAC", k, encoder.encode(payload));
  return `${payload}.${toBase64Url(signature)}`;
}

export async function verifySessionToken(token: string | undefined) {
  if (!token) return false;
  const [version, expires, signature] = token.split(".");
  if (version !== "v1" || !expires || !signature || Number(expires) < Date.now()) return false;
  const k = await key();
  if (!k) return false;
  try {
    return await crypto.subtle.verify("HMAC", k, fromBase64Url(signature), encoder.encode(`v1.${expires}`));
  } catch {
    return false;
  }
}
