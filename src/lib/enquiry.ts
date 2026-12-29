import { z } from "zod";
import { locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** Maps a head-count to the closest guest option. */
export function guestBucket(n: number, options: string[]) {
  const limits = [50, 150, 300, 600, 1000];
  const index = limits.findIndex((limit) => n < limit);
  return options[index === -1 ? limits.length : index];
}

const indianMobile = /^(?:\+?91[\s-]?)?0?[6-9]\d{4}[\s-]?\d{5}$/;

/**
 * Shared by the browser form and the /api/enquiry route.
 * Messages are keys of `form.errors` in the dictionaries, so each
 * visitor sees them in their own language.
 */
export const enquirySchema = z.object({
  name: z.string().trim().min(2, "nameRequired").max(80, "nameTooLong"),
  phone: z.string().trim().regex(indianMobile, "phoneInvalid"),
  whatsapp: z.union([z.literal(""), z.string().trim().regex(indianMobile, "whatsappInvalid")]).optional(),
  email: z.union([z.literal(""), z.email("emailInvalid")]).optional(),
  eventType: z.string().trim().min(1, "eventRequired").max(80, "tooLong"),
  eventDate: z
    .string()
    .trim()
    .max(10)
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "dateInvalid")
    .optional(),
  guests: z.string().trim().max(40, "tooLong").optional(),
  budget: z.string().trim().max(60, "tooLong").optional(),
  location: z.string().trim().max(120, "locationTooLong").optional(),
  message: z.string().trim().max(1500, "messageTooLong").optional(),
  /** The language the visitor used, so the reply can match it. */
  locale: z.enum(locales).optional(),
  /** Honeypot — real people never see or fill this field. */
  company: z.string().max(200).optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export type EnquiryField = keyof EnquiryInput;

export type EnquiryErrorCode = keyof Dictionary["form"]["errors"];

/** Narrows any server or validation message to a known error key. */
export function errorCode(value: unknown, dict: Dictionary): EnquiryErrorCode {
  return typeof value === "string" && value in dict.form.errors ? (value as EnquiryErrorCode) : "generic";
}

/** Turns an enquiry into a friendly WhatsApp / email message. */
export function enquiryToText(data: Partial<EnquiryInput>, labels: Dictionary["form"]["text"], locale: Locale = "en") {
  const lines = [
    labels.greeting,
    "",
    data.name && `${labels.name}: ${data.name}`,
    data.phone && `${labels.phone}: ${data.phone}`,
    data.whatsapp && `${labels.whatsapp}: ${data.whatsapp}`,
    data.email && `${labels.email}: ${data.email}`,
    data.eventType && `${labels.event}: ${data.eventType}`,
    data.eventDate && `${labels.date}: ${formatDate(data.eventDate, locale)}`,
    data.guests && `${labels.guests}: ${data.guests}`,
    data.budget && `${labels.budget}: ${data.budget}`,
    data.location && `${labels.location}: ${data.location}`,
    data.message && `\n${data.message}`,
  ];
  return lines.filter(Boolean).join("\n");
}

export function formatDate(iso: string, locale: Locale = "en") {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(locale === "ml" ? "ml-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" });
}
