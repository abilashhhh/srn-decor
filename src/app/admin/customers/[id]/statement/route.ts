import { fileAccess } from "@/lib/admin/auth";
import { getCustomer, ledger } from "@/lib/admin/customers";
import { missing, paperLang, pdf, refused } from "@/lib/admin/files";
import { statementPdf } from "@/lib/admin/pdf";
import { getSettings } from "@/lib/admin/settings";

/** GET /admin/customers/12/statement: every bill and payment, with the balance. */
export async function GET(request: Request, { params }: RouteContext<"/admin/customers/[id]/statement">) {
  const who = await fileAccess("customers.money");
  if (!who) return refused();
  const id = Number((await params).id);
  const customer = Number.isInteger(id) ? await getCustomer(who.biz, id) : null;
  if (!customer || (customer.deletedAt && who.user.role !== "admin")) return missing();
  const settings = await getSettings(who.biz);
  return pdf(await statementPdf(who.biz, settings, paperLang(request, settings), customer, await ledger(id)), `statement-${customer.name}`, request);
}
