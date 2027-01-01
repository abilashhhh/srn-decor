import { fileAccess } from "@/lib/admin/auth";
import { missing, photo, refused } from "@/lib/admin/files";
import { getItemImage } from "@/lib/admin/inventory";

/** GET /admin/item-image/12?v=…: an item's photo, for people who may see that business's stock. */
export async function GET(_: Request, { params }: RouteContext<"/admin/item-image/[id]">) {
  const who = await fileAccess();
  if (!who) return refused();
  const id = Number((await params).id);
  const image = Number.isInteger(id) ? await getItemImage(who.biz, id) : null;
  return image ? photo(image) : missing();
}
