import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { siteConfig } from "@/config/site";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** ₹1,25,000 — Indian digit grouping. */
export function formatINR(value: number) {
  return inr.format(Math.round(value));
}

/** Which contact channels have real details in config/site.ts. */
export const has = {
  phone: siteConfig.phone !== "",
  whatsapp: siteConfig.whatsapp !== "",
  email: siteConfig.email !== "",
};

/** Link that opens a WhatsApp chat (with the business by default), optionally pre-filled. */
export function whatsappLink(message?: string, number: string = siteConfig.whatsapp) {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function telLink(phone: string = siteConfig.phone) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function mailLink(email: string = siteConfig.email) {
  return `mailto:${email}`;
}

/**
 * Builds a size-capped Unsplash URL. Next/Image resizes it further,
 * so this only keeps the source download reasonable.
 */
export function unsplash(id: string, width = 1800, height?: number) {
  const params = new URLSearchParams({
    auto: "format",
    fit: "crop",
    w: String(width),
    q: "80",
  });
  if (height) {
    params.set("h", String(height));
    params.set("crop", "entropy");
  }
  return `https://images.unsplash.com/photo-${id}?${params.toString()}`;
}

/** Photo source: a path in /public, or an Unsplash id. */
export function photo(id: string, width?: number) {
  return id.startsWith("/") ? id : unsplash(id, width);
}

/** Photographs from Unsplash are samples; the ones in /public are our own work. */
export function isSample(id: string) {
  return !id.startsWith("/");
}

export function absoluteUrl(path = "/") {
  return new URL(path, siteConfig.url).toString();
}

/** A photograph's full address, for share cards and search engines. */
export function photoUrl(id: string) {
  return isSample(id) ? unsplash(id, 1200, 630) : absoluteUrl(id);
}

/** wa.me link to any number typed the Indian way ("094476 20226" → 919447620226), with a message ready to send. */
export function whatsappTo(phone: string, message?: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
