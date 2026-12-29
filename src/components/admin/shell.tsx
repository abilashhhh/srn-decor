"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, CalendarCheck, ClipboardList, ExternalLink, Inbox, LayoutDashboard, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/ui/logo";
import { ThemeButton } from "@/components/ui/theme";
import { logout } from "@/app/admin/actions";

const nav = [
  { href: "/admin", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { href: "/admin/inventory", label: "Inventory", short: "Stock", icon: Boxes },
  { href: "/admin/availability", label: "Availability", short: "Free", icon: CalendarCheck },
  { href: "/admin/bookings", label: "Bookings", short: "Bookings", icon: ClipboardList },
  { href: "/admin/enquiries", label: "Enquiries", short: "Enquiries", icon: Inbox },
];

function isCurrent(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Sidebar on desktop; top bar and bottom tabs on phones. */
export function AdminShell({ newEnquiries, children }: { newEnquiries: number; children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-svh flex-col bg-band px-4 py-6 text-on-band [--focus:var(--band-accent)] lg:flex">
        <Link href="/admin" className="flex items-center gap-3 px-2">
          <LogoMark className="size-9 text-band-accent" />
          <span className="leading-none">
            <span className="block font-display text-lg whitespace-nowrap text-on-band">SRN Decorations</span>
            <span className="mt-1 block text-[0.75rem] font-medium tracking-[0.12em] text-on-band-2 uppercase">Admin</span>
          </span>
        </Link>
        <nav aria-label="Admin" className="mt-10 flex-1">
          <ul className="space-y-1">
            {nav.map(({ href, label, icon: Icon }) => {
              const current = isCurrent(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                      current ? "bg-band-2 text-on-band" : "text-on-band-2 hover:bg-band-2 hover:text-on-band",
                    )}
                  >
                    <Icon className={cn("size-[18px]", current ? "text-band-accent" : "")} strokeWidth={1.6} />
                    {label}
                    {href === "/admin/enquiries" && newEnquiries > 0 && (
                      <span className="ml-auto rounded-full bg-band-accent px-2 py-0.5 text-xs font-bold text-[#173c32]">
                        {newEnquiries}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <ThemeButton label="Switch between light and dark" className="mb-3 text-on-band-2" />
        <div className="space-y-1 border-t border-on-band-2/20 pt-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-on-band-2 transition-colors hover:bg-band-2 hover:text-on-band"
          >
            <ExternalLink className="size-[18px]" strokeWidth={1.6} /> View website
          </a>
          <form action={logout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-on-band-2 transition-colors hover:bg-band-2 hover:text-on-band"
            >
              <LogOut className="size-[18px]" strokeWidth={1.6} /> Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Phones and tablets */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-hair bg-page px-4 lg:hidden">
          <Link href="/admin" className="flex items-center gap-2.5">
            <LogoMark className="size-8 text-gold" />
            <span className="font-display text-lg text-fg">SRN Admin</span>
          </Link>
          <div className="flex items-center">
            <ThemeButton label="Switch between light and dark" className="text-fg-2" />
            <form action={logout}>
              <button type="submit" className="flex size-11 items-center justify-center text-fg-2" aria-label="Sign out">
                <LogOut className="size-5" strokeWidth={1.75} />
              </button>
            </form>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-16">{children}</main>

        <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-hair bg-page pb-[env(safe-area-inset-bottom)] lg:hidden">
          {nav.map(({ href, short, icon: Icon }) => {
            const current = isCurrent(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative flex h-15 flex-col items-center justify-center gap-1 text-[0.8125rem] font-medium",
                  current ? "text-fg" : "text-fg-2",
                )}
              >
                {current && <span className="absolute inset-x-5 top-0 h-0.5 bg-gold" />}
                <Icon className="size-5" strokeWidth={1.6} />
                {short}
                {href === "/admin/enquiries" && newEnquiries > 0 && (
                  <span className="absolute top-2 right-[calc(50%-1.2rem)] size-2 rounded-full bg-gold" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
