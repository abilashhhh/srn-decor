import { UserRound } from "lucide-react";
import type { T } from "@/lib/admin/i18n";

/** An employee's photo, or a plain figure. */
export function PersonPhoto({ id, version, size }: { id: number; version: string | null; size: number }) {
  const box = { width: size, height: size };
  return version ? (
    // Private photos can't go through the image optimiser.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/admin/picture/employee/${id}?v=${encodeURIComponent(version)}`} alt="" style={box} loading="lazy" className="shrink-0 rounded-full border border-hair object-cover" />
  ) : (
    <span aria-hidden style={box} className="flex shrink-0 items-center justify-center rounded-full bg-tint text-fg-2"><UserRound style={{ width: size / 2, height: size / 2 }} strokeWidth={1.7} /></span>
  );
}

/** 510 → "8 h 30 min" */
export const hours = (t: T, minutes: number) => t("{h} h {m} min", { h: Math.floor(minutes / 60), m: minutes % 60 });

/** "17:30" → "5:30 pm" */
export function clockText(time: string) {
  if (!time) return "";
  const h = Number(time.slice(0, 2));
  return `${h % 12 || 12}:${time.slice(3)} ${h < 12 ? "am" : "pm"}`;
}
