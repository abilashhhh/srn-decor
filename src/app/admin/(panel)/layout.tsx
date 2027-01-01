import { after } from "next/server";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/shell";
import { currentBiz, currentUser } from "@/lib/admin/auth";
import { dailyWork } from "@/lib/admin/backup";
import { badges } from "@/lib/admin/oversight";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  // The daily backup and overdue reminders, once the page has been sent.
  after(() => dailyWork().catch((error) => console.error("[daily]", error)));
  const [biz, counts] = await Promise.all([currentBiz(user), badges(user)]);
  return <AdminShell user={user} biz={biz} counts={counts}>{children}</AdminShell>;
}
