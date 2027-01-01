import { fileAccess } from "@/lib/admin/auth";
import { missing, paperLang, pdf, refused } from "@/lib/admin/files";
import { getOrder, getReceipt } from "@/lib/admin/orders";
import { receiptPdf } from "@/lib/admin/pdf";
import { getSettings } from "@/lib/admin/settings";

/** GET /admin/receipts/12/pdf: what was sent or taken back on one trip, to sign. */
export async function GET(request: Request, { params }: RouteContext<"/admin/receipts/[id]/pdf">) {
  const who = await fileAccess("bookings.view");
  if (!who || who.biz !== "scaff") return refused();
  const id = Number((await params).id);
  const receipt = Number.isInteger(id) ? await getReceipt(id) : null;
  const found = receipt && (await getOrder(receipt.orderId));
  if (!receipt || !found || (found.order.deletedAt && who.user.role !== "admin")) return missing();
  const settings = await getSettings("scaff");
  return pdf(await receiptPdf("scaff", settings, paperLang(request, settings), receipt, found.order, found.lines), `receipt-${receipt.number}`, request);
}
