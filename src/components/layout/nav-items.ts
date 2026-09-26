import { stripLocale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** Main navigation. Labels come from `nav` in the dictionaries. */
export const navItems: { href: string; key: keyof Dictionary["nav"] }[] = [
  { href: "/", key: "home" },
  { href: "/#about", key: "about" },
  { href: "/services", key: "services" },
  { href: "/gallery", key: "gallery" },
  { href: "/#estimate", key: "estimate" },
  { href: "/contact", key: "contact" },
];

export function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  const path = stripLocale(pathname);
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}
