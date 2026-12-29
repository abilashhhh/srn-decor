import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** MapLibre's worker script, copied out of the installed package at build time so the two always match. */
export const dynamic = "force-static";

export async function GET() {
  const file = await readFile(join(process.cwd(), "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs"), "utf8");
  return new Response(file, {
    headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "public, max-age=86400" },
  });
}
