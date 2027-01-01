import "server-only";
import { z } from "zod";
import type { K } from "@/lib/admin/i18n";
import { toPaise } from "@/lib/admin/money";
import { isIsoDate, today } from "@/lib/dates";

/* Form fields as the operations read them. Messages are phrases from the dictionary. */

const say = (message: K) => message;

export const id = z.coerce.number({ error: say("Check this field") }).int().positive();
export const text = (max: number) => z.string().default("").transform((v) => v.trim().slice(0, max));
export const required = (message: K, max = 120) => z.string({ error: say(message) }).trim().min(2, say(message)).transform((v) => v.slice(0, max));
export const count = z.coerce.number({ error: say("Enter a whole number") }).int(say("Enter a whole number")).min(0, say("Can't be negative")).max(10_000_000, say("Check this field"));
export const some = count.refine((n) => n > 0, say("Enter how many"));
export const amount = z.string().default("").transform(toPaise).refine((n) => !Number.isNaN(n), say("Enter an amount, like 1250 or 12.50"));
export const paid = amount.refine((n) => n > 0, say("Enter an amount"));
export const date = z.string().default("").refine(isIsoDate, say("Choose a date"));
export const pastDate = date.refine((d) => d <= today(), say("This date is in the future"));
export const time = z.string().default("").refine((v) => v === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), say("Enter a time"));
export const method = z.enum(["cash", "upi", "bank"], { error: say("Choose how it was paid") });
// Browsers leave out empty file fields and unticked boxes, so these may be missing altogether.
export const optionalId = z.any().optional().transform((v) => (v === "" || v == null ? null : v)).pipe(id.nullable());
export const yes = z.any().optional().transform((v) => v === "1" || v === "on" || v === true);

/** A list sent as JSON text. */
export const rows = <S extends z.ZodType>(row: S, message: K) =>
  z
    .string()
    .default("[]")
    .transform((v, ctx) => {
      try {
        return JSON.parse(v) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: say(message) });
        return z.NEVER;
      }
    })
    .pipe(z.array(row, { error: say(message) }).min(1, say(message)).max(200, say("Check this field")));

const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** JPEG, PNG and WebP files start with these bytes; anything else isn't a photo. */
function looksLikeImage(bytes: Uint8Array) {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  return (
    starts(0xff, 0xd8, 0xff) ||
    starts(0x89, 0x50, 0x4e, 0x47) ||
    (starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50)
  );
}

/** A photo to save, "remove", or null to leave it as it is. */
export const photo = z.any().optional().transform(async (file, ctx): Promise<{ data: Uint8Array; type: string } | "remove" | null> => {
  if (file === "remove") return "remove";
  if (!(file instanceof File) || file.size === 0) return null;
  const data = file.size <= 3.8 * 1024 * 1024 ? new Uint8Array(await file.arrayBuffer()) : null;
  if (!data || !TYPES.includes(file.type) || !looksLikeImage(data)) {
    ctx.addIssue({ code: "custom", message: say("Use a JPG, PNG or WebP photo under 4 MB.") });
    return z.NEVER;
  }
  return { data, type: file.type };
});
