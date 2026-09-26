import { z } from "zod";
import { services } from "@/data/services";

export const eventTypeOptions = [...services.map((s) => s.title), "Other"];

export const guestOptions = ["Under 50", "50 – 150", "150 – 300", "300 – 600", "600 – 1000", "1000+"];

/** Maps a head-count to the closest guest option. */
export function guestBucket(n: number) {
  if (n < 50) return guestOptions[0];
  if (n < 150) return guestOptions[1];
  if (n < 300) return guestOptions[2];
  if (n < 600) return guestOptions[3];
  if (n < 1000) return guestOptions[4];
  return guestOptions[5];
}

export const budgetOptions = [
  "Under ₹25,000",
  "₹25,000 – ₹75,000",
  "₹75,000 – ₹1,50,000",
  "₹1,50,000 – ₹3,00,000",
  "₹3,00,000+",
  "Not sure yet",
];

const indianMobile = /^(?:\+?91[\s-]?)?0?[6-9]\d{4}[\s-]?\d{5}$/;

/** Shared by the browser form and the /api/enquiry route. */
export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(indianMobile, "Enter a valid 10-digit mobile number"),
  email: z.union([z.literal(""), z.email("Enter a valid email address")]).optional(),
  eventType: z.string().trim().min(1, "Choose the type of event").max(60),
  eventDate: z
    .string()
    .trim()
    .max(10)
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Choose a valid date")
    .optional(),
  guests: z.string().trim().max(30).optional(),
  budget: z.string().trim().max(40).optional(),
  location: z.string().trim().max(120, "Location is too long").optional(),
  message: z.string().trim().max(1500, "Please keep the message under 1500 characters").optional(),
  /** Honeypot — real people never see or fill this field. */
  company: z.string().max(200).optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export type EnquiryField = keyof EnquiryInput;

/** Turns an enquiry into a friendly WhatsApp / email message. */
export function enquiryToText(data: Partial<EnquiryInput>) {
  const lines = [
    `Hello SRN Decorations! I'd like to enquire about an event.`,
    "",
    data.name && `Name: ${data.name}`,
    data.phone && `Phone: ${data.phone}`,
    data.email && `Email: ${data.email}`,
    data.eventType && `Event: ${data.eventType}`,
    data.eventDate && `Date: ${formatDate(data.eventDate)}`,
    data.guests && `Guests: ${data.guests}`,
    data.budget && `Budget: ${data.budget}`,
    data.location && `Venue / Location: ${data.location}`,
    data.message && `\n${data.message}`,
  ];
  return lines.filter(Boolean).join("\n");
}

export function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}
