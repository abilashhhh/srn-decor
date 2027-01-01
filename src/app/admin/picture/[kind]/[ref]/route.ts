import { fileAccess } from "@/lib/admin/auth";
import { missing, photo, refused } from "@/lib/admin/files";
import { getPicture } from "@/lib/admin/inventory";
import { getEmployee } from "@/lib/admin/people";

/** GET /admin/picture/employee/3 or /admin/picture/logo/scaff */
export async function GET(_: Request, { params }: RouteContext<"/admin/picture/[kind]/[ref]">) {
  const { kind, ref } = await params;
  if (kind === "employee") {
    const who = await fileAccess("attendance");
    if (!who) return refused();
    const id = Number(ref);
    if (!Number.isInteger(id) || !(await getEmployee(who.biz, id))) return missing();
    const image = await getPicture("employee", id);
    return image ? photo(image) : missing();
  }
  if (kind !== "logo" || !(await fileAccess("admin"))) return refused();
  const image = await getPicture("logo", ref);
  return image ? photo(image) : missing();
}
