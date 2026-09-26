"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { passwordMatches, recordFailedAttempt, requireAdmin, tooManyAttempts } from "@/lib/admin/auth";
import { ADMIN_COOKIE, createSessionToken, SESSION_DAYS } from "@/lib/admin/session";
import {
  adjustStock,
  createItem,
  IMAGE_TYPES,
  importItems,
  listItemsWithStock,
  readImport,
  removeItemImage,
  setArchived,
  setItemImage,
  updateItem,
  type Adjustment,
} from "@/lib/admin/inventory";
import {
  cancelBooking,
  createBooking,
  dispatchBooking,
  returnBooking,
  updateBooking,
} from "@/lib/admin/bookings";
import { updateEnquiry, type EnquiryStatus } from "@/lib/admin/enquiries";
import { loadSampleData, removeSampleData } from "@/lib/admin/sample-data";
import { isIsoDate } from "@/lib/dates";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  problems?: string[];
};

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const count = z.coerce.number({ error: "Enter a number" }).int("Use a whole number").min(0, "Can't be negative");

function fieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

function idFrom(formData: FormData, key = "id") {
  const id = Number(formData.get(key));
  return Number.isInteger(id) && id > 0 ? id : null;
}

/* ------------------------------------------------------------------ */
/*  Session                                                            */
/* ------------------------------------------------------------------ */

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooManyAttempts(ip)) return { message: "Too many attempts. Please wait 15 minutes and try again." };

  if (!passwordMatches(String(formData.get("password") ?? ""))) {
    recordFailedAttempt(ip);
    return { message: "That password isn't right." };
  }

  (await cookies()).set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ */
/*  Inventory                                                          */
/* ------------------------------------------------------------------ */

const itemSchema = z.object({
  name: text(120).min(2, "Give the item a name"),
  category: text(60).transform((v) => v || "General"),
  unit: text(20).transform((v) => v || "pcs"),
  minQty: count,
  location: text(80),
  notes: text(1000),
});

/** JPEG, PNG and WebP files start with these bytes; anything else isn't a photo. */
function looksLikeImage(bytes: Uint8Array) {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  return (
    starts(0xff, 0xd8, 0xff) ||
    starts(0x89, 0x50, 0x4e, 0x47) ||
    (starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50)
  );
}

async function readPhoto(formData: FormData) {
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { photo: null };
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) return { error: "Use a JPG, PNG or WebP photo." };
  if (file.size > 3.8 * 1024 * 1024) return { error: "That photo is too large (4 MB at most)." };
  const data = await file.arrayBuffer();
  if (!looksLikeImage(new Uint8Array(data))) return { error: "That file doesn't look like a photo." };
  return { photo: { data, type: file.type } };
}

export async function saveItem(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = idFrom(formData);
  const { photo, error: photoError } = await readPhoto(formData);
  if (photoError) return { errors: { image: photoError } };
  const parsed = itemSchema.safeParse(Object.fromEntries(formData));
  const total = count.safeParse(formData.get("total") ?? 0);
  if (!parsed.success || (!id && !total.success)) {
    return {
      errors: {
        ...(parsed.success ? {} : fieldErrors(parsed.error)),
        ...(!id && !total.success ? { total: total.error.issues[0].message } : {}),
      },
    };
  }

  if (id) {
    await updateItem(id, parsed.data);
    if (photo) await setItemImage(id, photo.data, photo.type);
    else if (formData.get("removeImage") === "1") await removeItemImage(id);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Saved." };
  }
  const newId = await createItem({ ...parsed.data, total: total.data ?? 0 });
  if (photo) await setItemImage(newId, photo.data, photo.type);
  revalidatePath("/admin", "layout");
  redirect(`/admin/inventory/${newId}?created=1`);
}

const adjustSchema = z.object({
  kind: z.enum(["purchase", "damaged", "repaired", "lost", "correction"]),
  qty: count,
  note: text(300),
});

export async function adjustItem(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = idFrom(formData);
  const parsed = adjustSchema.safeParse(Object.fromEntries(formData));
  if (!id) return { message: "Item not found." };
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  if (parsed.data.kind !== "correction" && parsed.data.qty === 0) return { errors: { qty: "Enter how many" } };

  const problem = await adjustStock(id, parsed.data.kind as Adjustment, parsed.data.qty, parsed.data.note);
  if (problem) return { message: problem };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Stock updated." };
}

export async function archiveItem(formData: FormData) {
  await requireAdmin();
  const id = idFrom(formData);
  if (!id) return;
  const archive = formData.get("archive") === "1";
  const problem = await setArchived(id, archive);
  revalidatePath("/admin", "layout");
  redirect(problem ? `/admin/inventory/${id}?error=${encodeURIComponent(problem)}` : archive ? "/admin/inventory" : `/admin/inventory/${id}`);
}

export async function importInventory(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  let input = String(formData.get("text") ?? "");
  const file = formData.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > 2_000_000) return { message: "That file is too large (2 MB at most)." };
    input = await file.text();
  }
  if (!input.trim()) return { message: "Choose a CSV file or paste your list first." };

  const { rows, problems } = readImport(input);
  if (!rows.length) return { message: "No items found to import.", problems };
  const result = await importItems(rows);
  revalidatePath("/admin", "layout");
  return {
    ok: true,
    message: `Imported ${rows.length - result.skipped.length} rows: ${result.created} new, ${result.updated} updated.`,
    problems: [...problems, ...result.skipped],
  };
}

/* ------------------------------------------------------------------ */
/*  Bookings                                                           */
/* ------------------------------------------------------------------ */

const bookingSchema = z
  .object({
    title: text(120).min(2, "Name the event"),
    clientName: text(80),
    clientPhone: text(30),
    venue: text(160),
    start: z.string().refine(isIsoDate, "Choose a start date"),
    end: z.string().refine(isIsoDate, "Choose an end date"),
    notes: text(1500),
    enquiryId: z.coerce.number().int().positive().nullable().catch(null),
    items: z
      .string()
      .transform((v, ctx) => {
        try {
          return JSON.parse(v) as unknown;
        } catch {
          ctx.addIssue({ code: "custom", message: "Items couldn't be read" });
          return z.NEVER;
        }
      })
      .pipe(
        z
          .array(z.object({ itemId: z.number().int().positive(), qty: z.number().int().positive("Quantity must be at least 1") }))
          .min(1, "Add at least one item"),
      ),
  })
  .refine((b) => b.end >= b.start, { path: ["end"], message: "End date is before the start date" });

export async function saveBooking(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = idFrom(formData);
  const raw = Object.fromEntries(formData);
  const parsed = bookingSchema.safeParse({ ...raw, enquiryId: raw.enquiryId || null });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  // Merge duplicate rows of the same item.
  const merged = new Map<number, number>();
  for (const line of parsed.data.items) merged.set(line.itemId, (merged.get(line.itemId) ?? 0) + line.qty);
  const input = { ...parsed.data, items: [...merged].map(([itemId, qty]) => ({ itemId, qty })) };

  const result = id ? await updateBooking(id, input) : await createBooking(input);
  if ("problems" in result && result.problems) return { problems: result.problems };
  revalidatePath("/admin", "layout");
  redirect(`/admin/bookings/${result.id}${id ? "" : "?created=1"}`);
}

export async function dispatch(formData: FormData) {
  await requireAdmin();
  const id = idFrom(formData);
  if (!id) return;
  const problem = await dispatchBooking(id);
  revalidatePath("/admin", "layout");
  redirect(`/admin/bookings/${id}${problem ? `?error=${encodeURIComponent(problem)}` : ""}`);
}

export async function checkIn(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = idFrom(formData);
  if (!id) return { message: "Booking not found." };
  const returns: { itemId: number; returned: number; damaged: number }[] = [];
  for (const [key, value] of formData) {
    const match = key.match(/^returned-(\d+)$/);
    if (!match) continue;
    const itemId = Number(match[1]);
    const returned = Number(value);
    const damaged = Number(formData.get(`damaged-${itemId}`) ?? 0);
    if (!Number.isInteger(returned) || returned < 0 || !Number.isInteger(damaged) || damaged < 0) {
      return { message: "Use whole numbers for returned and damaged pieces." };
    }
    if (damaged > returned) return { message: "Damaged pieces can't be more than those returned." };
    returns.push({ itemId, returned, damaged });
  }
  const problem = await returnBooking(id, returns);
  if (problem) return { message: problem };
  revalidatePath("/admin", "layout");
  redirect(`/admin/bookings/${id}`);
}

export async function cancel(formData: FormData) {
  await requireAdmin();
  const id = idFrom(formData);
  if (!id) return;
  const problem = await cancelBooking(id);
  revalidatePath("/admin", "layout");
  redirect(`/admin/bookings/${id}${problem ? `?error=${encodeURIComponent(problem)}` : ""}`);
}

/** Free stock per item for a date range — used live by the booking form. */
export async function availabilityFor(start: string, end: string, excludeBooking = 0) {
  await requireAdmin();
  if (!isIsoDate(start) || !isIsoDate(end) || end < start) return null;
  const items = await listItemsWithStock({ start, end, excludeBooking });
  return Object.fromEntries(items.map((i) => [i.id, Math.max(0, i.available)]));
}

/* ------------------------------------------------------------------ */
/*  Enquiries                                                          */
/* ------------------------------------------------------------------ */

const enquiryStatuses: EnquiryStatus[] = ["new", "contacted", "booked", "closed"];

export async function saveEnquiry(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = idFrom(formData);
  const status = String(formData.get("status")) as EnquiryStatus;
  if (!id || !enquiryStatuses.includes(status)) return { message: "Couldn't update this enquiry." };
  await updateEnquiry(id, status, String(formData.get("notes") ?? "").slice(0, 2000));
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Saved." };
}

/* ------------------------------------------------------------------ */
/*  Sample data                                                        */
/* ------------------------------------------------------------------ */

export async function addSampleData() {
  await requireAdmin();
  await loadSampleData();
  revalidatePath("/admin", "layout");
  redirect("/admin?sample=added");
}

export async function clearSampleData() {
  await requireAdmin();
  const problem = await removeSampleData();
  revalidatePath("/admin", "layout");
  redirect(problem ? `/admin?error=${encodeURIComponent(problem)}` : "/admin?sample=removed");
}
