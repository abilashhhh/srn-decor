import { stripLocale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { hasEvents } from "@/data/events";

type NavItem = { href: string; key: keyof Dictionary["nav"] };

/** Main navigation. Labels come from `nav` in the dictionaries. */
export const navItems: NavItem[] = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/services", key: "services" },
  { href: "/packages", key: "packages" },
  { href: "/gallery", key: "gallery" },
  { href: "/contact", key: "contact" },
];

/** Planning tools and extras: in the footer and the phone menu. */
export const extraItems: NavItem[] = [
  { href: "/design-your-stage", key: "design" },
  { href: "/packages#estimate", key: "estimate" },
  ...(hasEvents ? [{ href: "/events", key: "events" } as const] : []),
];

export function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  const path = stripLocale(pathname);
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}
