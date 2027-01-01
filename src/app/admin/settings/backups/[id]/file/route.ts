import { fileAccess } from "@/lib/admin/auth";
import { getBackup } from "@/lib/admin/backup";
import { file, missing, refused } from "@/lib/admin/files";

/** GET /admin/settings/backups/4/file: a backup to keep somewhere else. */
export async function GET(_: Request, { params }: RouteContext<"/admin/settings/backups/[id]/file">) {
  if (!(await fileAccess("admin"))) return refused();
  const id = Number((await params).id);
  const backup = Number.isInteger(id) ? await getBackup(id) : null;
  return backup ? file(backup.data, "application/gzip", `srn-backup-${backup.at.replace(/[ :]/g, "-")}.json.gz`) : missing();
}
