"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ExternalLink, LayoutGrid, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { logout, switchBusiness } from "@/app/admin/actions";
import { useT } from "@/components/admin/i18n";
import { sectionsFor } from "@/components/admin/nav";
import { ThemeButton } from "@/components/ui/theme";
import { bizName, bizShort, businesses, can, canUse, type Biz, type User } from "@/lib/admin/permissions";
import type { Counts } from "@/lib/admin/oversight";
import { cn } from "@/lib/utils";

const isCurrent = (pathname: string, href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));

const Count = ({ n, className }: { n: number; className?: string }) =>
  n > 0 ? <span className={cn("min-w-5 rounded-full bg-danger px-1.5 text-center text-[0.75rem] leading-5 font-bold text-white dark:text-[#2a1110]", className)}>{n > 99 ? "99+" : n}</span> : null;

/** Decorations | Scaffoldings. Changes what the whole portal shows. */
function BusinessSwitch({ user, biz, counts, className }: { user: User; biz: Biz; counts: Partial<Record<Biz, Counts>>; className?: string }) {
  const t = useT();
  const open = businesses.filter((b) => canUse(user, b));
  if (open.length < 2) return <p className={cn("truncate font-bold text-brand", className)}>{t(bizName[open[0] ?? biz])}</p>;
  return (
    <form action={switchBusiness} aria-label={t("Business")} className={cn("grid grid-cols-2 gap-1 rounded-xl bg-tint p-1", className)}>
      {open.map((b) => (
        <button
          key={b}
          name="biz"
          value={b}
          aria-pressed={b === biz}
          className={cn("relative min-h-10 min-w-0 cursor-pointer rounded-lg px-1 text-[min(0.875rem,4vw)] leading-tight lg:text-[0.875rem] [:lang(ml)_&]:text-[min(0.875rem,3.1vw)] lg:[:lang(ml)_&]:text-[0.75rem] font-semibold transition-colors", b === biz ? "bg-brand text-on-brand" : "text-fg-2 hover:text-fg")}
        >
          {t(bizShort[b])}
          {/* Something is waiting in the other business. */}
          {b !== biz && (counts[b]?.approvals || counts[b]?.unread) ? <span className="absolute top-1 right-1 size-2.5 rounded-full bg-danger" /> : null}
        </button>
      ))}
    </form>
  );
}

/** Sidebar on a computer; top bar and bottom tabs on phones. */
export function AdminShell({ user, biz, counts, children }: { user: User; biz: Biz; counts: Partial<Record<Biz, Counts>>; children: ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const sections = sectionsFor(biz, (need) => can(user, need));
  const quick = sections.filter((s) => s.quick).slice(0, 4);
  const mine = counts[biz] ?? { unread: 0, approvals: 0, enquiries: 0 };
  const hidden = sections.filter((s) => !quick.includes(s));
  const waiting = hidden.reduce((n, s) => n + (s.count && s.count !== "unread" ? mine[s.count] : 0), 0);

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="no-print sticky top-0 hidden h-svh flex-col overflow-y-auto border-r border-hair bg-surface px-3 py-4 lg:flex">
        <BusinessSwitch user={user} biz={biz} counts={counts} />
        <nav aria-label={t("Menu")} className="mt-4 flex-1">
          <ul className="space-y-0.5">
            {sections.map(({ href, label, icon: Icon, count }) => {
              const current = isCurrent(pathname, href);
              return (
                <li key={href}>
                  <Link href={href} aria-current={current ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium transition-colors", current ? "bg-brand-soft text-brand" : "text-fg hover:bg-tint")}>
                    <Icon className="size-5 shrink-0" strokeWidth={1.8} />
                    <span className="min-w-0 flex-1">{user.role !== "admin" && href === "/admin/approvals" ? t("My requests") : t(label)}</span>
                    {count && <Count n={mine[count]} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-hair pt-3">
          <p className="min-w-0 truncate px-2 text-[0.875rem] text-fg-2">{user.name}</p>
          <div className="flex">
            <ThemeButton label={t("Light or dark")} className="text-fg-2" />
            <a href="/" target="_blank" rel="noopener noreferrer" aria-label={t("View website")} title={t("View website")} className="flex size-11 items-center justify-center rounded-full text-fg-2 hover:bg-tint"><ExternalLink className="size-5" /></a>
            <form action={logout}>
              <button type="submit" aria-label={t("Sign out")} title={t("Sign out")} className="flex size-11 cursor-pointer items-center justify-center rounded-full text-fg-2 hover:bg-tint"><LogOut className="size-5" /></button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="no-print sticky top-0 z-30 flex items-center gap-2 border-b border-hair bg-surface px-3 py-2 lg:hidden">
          <BusinessSwitch user={user} biz={biz} counts={counts} className="min-w-0 flex-1" />
          <Link href="/admin/notifications" aria-label={`${t("Notifications")}: ${mine.unread}`} className="relative flex size-11 shrink-0 items-center justify-center rounded-full text-fg">
            <Bell className="size-6" strokeWidth={1.8} />
            <Count n={mine.unread} className="absolute top-0.5 right-0" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pt-5 pb-32 lg:px-8 lg:pt-8 lg:pb-16">{children}</main>

        <nav aria-label={t("Menu")} className="no-print fixed inset-x-0 bottom-0 z-30 flex border-t border-hair bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
          {[...quick.map((s) => ({ ...s, n: s.count ? mine[s.count] : 0 })), { href: "/admin/more", short: "More" as const, icon: LayoutGrid, n: waiting }].map(({ href, short, icon: Icon, n }) => {
            const current = href === "/admin/more" ? pathname === href || hidden.some((s) => isCurrent(pathname, s.href)) : isCurrent(pathname, href);
            return (
              <Link key={href} href={href} aria-current={current ? "page" : undefined} className={cn("flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 text-[min(0.75rem,3.2vw)] leading-tight font-semibold", current ? "text-brand" : "text-fg-2")}>
                <span className={cn("relative flex h-8 w-14 items-center justify-center rounded-full", current && "bg-brand-soft")}>
                  <Icon className="size-5.5" strokeWidth={1.9} />
                  <Count n={n} className="absolute -top-1 left-8" />
                </span>
                <span className="max-w-full truncate">{t(short)}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <Toaster position="top-center" toastOptions={{ className: "!rounded-xl !text-[1rem]", duration: 3500 }} />
    </div>
  );
}
