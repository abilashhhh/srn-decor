import "server-only";
import { isLang, type Lang } from "@/lib/admin/i18n";
import type { Settings } from "@/lib/admin/settings";

/* Answers for the portal's file addresses (photos, PDFs, exports). */

export const refused = () => new Response("Not allowed.", { status: 403, headers: { "Cache-Control": "no-store" } });
export const missing = () => new Response("Not found.", { status: 404, headers: { "Cache-Control": "no-store" } });

export function file(data: BodyInit, type: string, name: string, inline = false) {
  return new Response(data, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${name.replace(/[^\w.-]+/g, "-")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** The language asked for with ?lang=, or the usual one for this business's bills. */
export function paperLang(request: Request, settings: Settings): Lang {
  const asked = new URL(request.url).searchParams.get("lang");
  return isLang(asked) ? asked : (settings.billLang as Lang);
}

/** Opens in the browser to read or print, or downloads with ?download=1. */
export const pdf = (data: Uint8Array<ArrayBuffer>, name: string, request: Request) => file(data, "application/pdf", `${name}.pdf`, !new URL(request.url).searchParams.has("download"));

/** Their addresses carry a version (?v=…), so a changed photo gets a new one. */
export const photo = ({ data, type }: { data: ArrayBuffer; type: string }) =>
  new Response(data, { headers: { "Content-Type": type, "Cache-Control": "private, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
