import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** Ready-made photos of common stock, in ./photos (sources in CREDITS.md there). An import can name one in its "photo" column. */
const names = [
  "sheet", "span", "prop", "column-box", "h-ladder", "plane-sheet", "iron-ladder", "aluminium-ladder", "pipe", "square-pipe", "clamp", "wheelbarrow", "trestle",
] as const;
export type PhotoName = (typeof names)[number];
export const isPhotoName = (v: string): v is PhotoName => (names as readonly string[]).includes(v);

export async function libraryPhoto(name: PhotoName) {
  try {
    return { data: new Uint8Array(await readFile(path.join(process.cwd(), "src/lib/admin/photos", `${name}.jpg`))), type: "image/jpeg" };
  } catch {
    return null;
  }
}
