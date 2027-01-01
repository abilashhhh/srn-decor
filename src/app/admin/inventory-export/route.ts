import { fileAccess } from "@/lib/admin/auth";
import { file, refused } from "@/lib/admin/files";
import { exportCsv } from "@/lib/admin/inventory";
import { today } from "@/lib/dates";

/** GET /admin/inventory-export: the whole inventory as a spreadsheet-friendly CSV. */
export async function GET() {
  const who = await fileAccess("inventory.view");
  if (!who) return refused();
  return file(await exportCsv(who.biz), "text/csv; charset=utf-8", `srn-${who.biz}-inventory-${today()}.csv`);
}
