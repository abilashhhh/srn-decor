import type { Metadata } from "next";
import { ExternalLink, LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions";
import { sectionsFor } from "@/components/admin/nav";
import { adminButton, PageTitle, Tile } from "@/components/admin/ui";
import { ThemeButton } from "@/components/ui/theme";
import { requirePage } from "@/lib/admin/auth";
import { badges } from "@/lib/admin/oversight";

export const metadata: Metadata = { title: "More" };

export default async function MorePage() {
  const { user, biz, t, can } = await requirePage();
  const counts = (await badges(user))[biz];
  const sections = sectionsFor(biz, can);
  const quick = sections.filter((s) => s.quick).slice(0, 4);
  return (
    <>
      <PageTitle title={t("More")} description={user.name} actions={<ThemeButton label={t("Light or dark")} className="border border-hair bg-surface" />} />
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {sections.filter((s) => !quick.includes(s)).map((s) => (
          <Tile key={s.href} href={s.href} icon={s.icon} label={user.role !== "admin" && s.href === "/admin/approvals" ? t("My requests") : t(s.short)} count={s.count ? counts?.[s.count] : 0} />
        ))}
      </div>
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <a href="/" target="_blank" rel="noopener noreferrer" className={adminButton({ variant: "secondary" })}><ExternalLink className="size-5" /> {t("View website")}</a>
        <form action={logout}><button type="submit" className={adminButton({ variant: "secondary", className: "w-full" })}><LogOut className="size-5" /> {t("Sign out")}</button></form>
      </div>
    </>
  );
}
