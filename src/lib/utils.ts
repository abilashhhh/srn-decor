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

export function absoluteUrl(path = "/") {
  return new URL(path, siteConfig.url).toString();
}
