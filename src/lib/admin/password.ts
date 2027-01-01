import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

/* Passwords are stored as salted scrypt hashes, never as text. */

const N = 2 ** 15;
const derive = (password: string, salt: Buffer, cost: number) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, { N: cost, r: 8, p: 1, maxmem: 128 * cost * 8 * 2 }, (error, key) => (error ? reject(error) : resolve(key))),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `scrypt$${N}$${salt.toString("base64url")}$${(await derive(password, salt, N)).toString("base64url")}`;
}

// Checked when there is no such user, so both answers take the same time.
const nobody = `scrypt$${N}$${Buffer.alloc(16).toString("base64url")}$${Buffer.alloc(32).toString("base64url")}`;

export async function checkPassword(password: string, stored: string | null) {
  const [, cost, salt, hash] = (stored ?? nobody).split("$");
  const expected = Buffer.from(hash, "base64url");
  const actual = await derive(password, Buffer.from(salt, "base64url"), Number(cost));
  return timingSafeEqual(actual, expected) && stored !== null;
}
