import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin/session";
import { exportCsv } from "@/lib/admin/inventory";
import { today } from "@/lib/dates";

/** GET /admin/inventory-export — the whole inventory as a spreadsheet-friendly CSV. */
export async function GET() {
  if (!(await verifySessionToken((await cookies()).get(ADMIN_COOKIE)?.value))) {
    return new Response("Sign in first.", { status: 401 });
  }
  return new Response(await exportCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="srn-inventory-${today()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
