import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin/session";
import { getItemImage } from "@/lib/admin/inventory";

/** GET /admin/item-image/12?v=… — an item's photo, for signed-in staff only. */
export async function GET(_: Request, { params }: RouteContext<"/admin/item-image/[id]">) {
  if (!(await verifySessionToken((await cookies()).get(ADMIN_COOKIE)?.value))) {
    return new Response("Sign in first.", { status: 401 });
  }
  const id = Number((await params).id);
  const image = Number.isInteger(id) ? await getItemImage(id) : null;
  if (!image) return new Response("No photo.", { status: 404 });

  return new Response(image.data, {
    headers: {
      "Content-Type": image.type,
      // The URL carries a version (?v=…), so a changed photo gets a new URL.
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
