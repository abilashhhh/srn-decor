import { requireAdmin } from "@/lib/admin/auth";
import { countEnquiries } from "@/lib/admin/enquiries";
import { isDatabaseConfigured } from "@/lib/db/client";
import { AdminShell } from "@/components/admin/shell";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();

  if (!isDatabaseConfigured()) {
    return (
      <AdminShell newEnquiries={0}>
        <div className="rounded-2xl border border-hair bg-surface p-8">
          <h1 className="font-display text-3xl">Connect a database</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg-2">
            The admin portal stores inventory, bookings and enquiries in a database. On this server, set{" "}
            <code className="font-mono text-[0.8125rem]">TURSO_DATABASE_URL</code> and <code className="font-mono text-[0.8125rem]">TURSO_AUTH_TOKEN</code>{" "}
            (see the README), then redeploy.
          </p>
        </div>
      </AdminShell>
    );
  }

  const counts = await countEnquiries();
  return <AdminShell newEnquiries={counts.new}>{children}</AdminShell>;
}
