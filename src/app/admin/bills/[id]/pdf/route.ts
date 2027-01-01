import { fileAccess } from "@/lib/admin/auth";
import { getInvoice } from "@/lib/admin/billing";
import { missing, paperLang, pdf, refused } from "@/lib/admin/files";
import { invoicePdf } from "@/lib/admin/pdf";
import { billNumber, getSettings } from "@/lib/admin/settings";

/** GET /admin/bills/12/pdf: the bill as a PDF; ?lang=ml in Malayalam, ?download=1 saves it. */
export async function GET(request: Request, { params }: RouteContext<"/admin/bills/[id]/pdf">) {
  const who = await fileAccess("billing.view");
  if (!who) return refused();
  const id = Number((await params).id);
  const found = Number.isInteger(id) ? await getInvoice(who.biz, id) : null;
  if (!found || (found.invoice.deletedAt && who.user.role !== "admin")) return missing();
  const settings = await getSettings(who.biz);
  return pdf(await invoicePdf(who.biz, settings, paperLang(request, settings), found.invoice, found.lines), billNumber(settings.prefix, found.invoice.number), request);
}
