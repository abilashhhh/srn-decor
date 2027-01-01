"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ExternalLink, LayoutGrid, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { logout, switchBusiness } from "@/app/admin/actions";
import { useT } from "@/components/admin/i18n";
import { quickCount, sectionCount, sectionsFor, type Section } from "@/components/admin/nav";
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

/** The pages inside the open section. Not shown while looking at one record. */
function Tabs({ section, pathname, counts }: { section?: Section; pathname: string; counts: Counts }) {
  const t = useT();
  if (!section || section.pages.length < 2 || !section.pages.some((p) => p.href === pathname)) return null;
  return (
    <nav aria-label={t(section.label)} className="no-scrollbar no-print -mx-4 mb-5 flex gap-1 overflow-x-auto border-b border-hair px-4 lg:mx-0 lg:px-0">
      {section.pages.map((p) => (
        <Link key={p.href} href={p.href} aria-current={p.href === pathname ? "page" : undefined} className={cn("-mb-px flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 font-semibold transition-colors", p.href === pathname ? "border-brand text-brand" : "border-transparent text-fg-2 hover:text-fg")}>
          {t(p.label)}
          {p.count && <Count n={counts[p.count]} />}
        </Link>
      ))}
    </nav>
  );
}

/** Sidebar on a computer; top bar and bottom tabs on phones. */
export function AdminShell({ user, biz, counts, children }: { user: User; biz: Biz; counts: Partial<Record<Biz, Counts>>; children: ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const sections = sectionsFor(biz, (need) => can(user, need));
  const quick = sections.slice(0, quickCount);
  const hidden = sections.slice(quickCount);
  const mine = counts[biz] ?? { unread: 0, approvals: 0, enquiries: 0 };
  // The bell already shows unread notifications on phones.
  const waiting = hidden.reduce((n, s) => n + sectionCount(s, { ...mine, unread: 0 }), 0);
  const open = sections.find((s) => s.pages.some((p) => isCurrent(pathname, p.href)));

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="no-print sticky top-0 hidden h-svh flex-col overflow-y-auto border-r border-hair bg-surface px-3 py-4 lg:flex">
        <BusinessSwitch user={user} biz={biz} counts={counts} />
        <nav aria-label={t("Menu")} className="mt-4 flex-1">
          <ul className="space-y-0.5">
            {sections.map((s) => (
              <li key={s.label}>
                <Link href={s.pages[0].href} aria-current={s === open ? "page" : undefined} className={cn("flex min-h-12 items-center gap-3 rounded-xl px-3 font-medium transition-colors", s === open ? "bg-brand-soft text-brand" : "text-fg hover:bg-tint")}>
                  <s.icon className="size-5 shrink-0" strokeWidth={1.8} />
                  <span className="min-w-0 flex-1">{t(s.label)}</span>
                  <Count n={sectionCount(s, mine)} />
                </Link>
              </li>
            ))}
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

        <main className="mx-auto w-full max-w-6xl px-4 pt-5 pb-32 lg:px-8 lg:pt-8 lg:pb-16">
          <Tabs section={open} pathname={pathname} counts={mine} />
          {children}
        </main>

        <nav aria-label={t("Menu")} className="no-print fixed inset-x-0 bottom-0 z-30 flex border-t border-hair bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
          {[...quick.map((s) => ({ href: s.pages[0].href, short: s.short, icon: s.icon, n: sectionCount(s, mine), current: s === open })), { href: "/admin/more", short: "More" as const, icon: LayoutGrid, n: waiting, current: pathname === "/admin/more" || (open !== undefined && hidden.includes(open)) }].map(({ href, short, icon: Icon, n, current }) => (
              <Link key={href} href={href} aria-current={current ? "page" : undefined} className={cn("flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 text-[min(0.75rem,3.2vw)] leading-tight font-semibold", current ? "text-brand" : "text-fg-2")}>
                <span className={cn("relative flex h-8 w-14 items-center justify-center rounded-full", current && "bg-brand-soft")}>
                  <Icon className="size-5.5" strokeWidth={1.9} />
                  <Count n={n} className="absolute -top-1 left-8" />
                </span>
                <span className="max-w-full truncate">{t(short)}</span>
              </Link>
          ))}
        </nav>
      </div>
      <Toaster position="top-center" toastOptions={{ className: "!rounded-xl !text-[1rem]", duration: 3500 }} />
    </div>
  );
}
