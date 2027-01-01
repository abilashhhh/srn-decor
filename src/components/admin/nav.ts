import { BarChart3, Bell, Boxes, CalendarCheck, CheckSquare, ClipboardList, Clock, Contact, History, Inbox, LayoutDashboard, ReceiptText, Settings, Trash2, Truck, UsersRound, Wallet, type LucideIcon } from "lucide-react";
import type { K } from "@/lib/admin/i18n";
import type { Biz, Permission } from "@/lib/admin/permissions";

type Count = "enquiries" | "approvals" | "unread";
export type Page = { href: string; label: K; icon: LucideIcon; need?: Permission | "admin"; only?: Biz; count?: Count };
export type Section = { label: K; short: K; icon: LucideIcon; pages: Page[] };

/** The menu, in order. A section with several pages shows them as tabs at the top. */
const menu: Section[] = [
  { label: "Dashboard", short: "Home", icon: LayoutDashboard, pages: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
  { label: "Inventory", short: "Stock", icon: Boxes, pages: [
    { href: "/admin/inventory", label: "Inventory", icon: Boxes, need: "inventory.view" },
    { href: "/admin/availability", label: "Availability", icon: CalendarCheck, need: "inventory.view", only: "decor" },
  ] },
  { label: "Bookings", short: "Bookings", icon: ClipboardList, pages: [{ href: "/admin/bookings", label: "Bookings", icon: ClipboardList, need: "bookings.view", only: "decor" }] },
  { label: "Orders", short: "Orders", icon: Truck, pages: [{ href: "/admin/orders", label: "Orders", icon: Truck, need: "bookings.view", only: "scaff" }] },
  { label: "Bills", short: "Bills", icon: ReceiptText, pages: [
    { href: "/admin/bills", label: "Bills", icon: ReceiptText, need: "billing.view" },
    { href: "/admin/cashbook", label: "Cashbook", icon: Wallet, need: "cash" },
    { href: "/admin/reports", label: "Reports", icon: BarChart3, need: "reports" },
  ] },
  { label: "Customers", short: "Customers", icon: Contact, pages: [
    { href: "/admin/customers", label: "Customers", icon: Contact, need: "customers.view" },
    { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, need: "enquiries", count: "enquiries" },
  ] },
  { label: "Employees", short: "Employees", icon: UsersRound, pages: [
    { href: "/admin/employees", label: "Employees and wages", icon: UsersRound, need: "admin" },
    { href: "/admin/attendance", label: "Attendance", icon: Clock, need: "attendance" },
  ] },
  { label: "Approvals", short: "Approvals", icon: CheckSquare, pages: [
    { href: "/admin/approvals", label: "Approvals", icon: CheckSquare, count: "approvals" },
    { href: "/admin/notifications", label: "Notifications", icon: Bell, count: "unread" },
    { href: "/admin/activity", label: "Activity", icon: History, need: "admin" },
    { href: "/admin/deleted", label: "Deleted records", icon: Trash2, need: "admin" },
  ] },
  { label: "Settings", short: "Settings", icon: Settings, pages: [{ href: "/admin/settings", label: "Settings", icon: Settings }] },
];

/** What this person may open in this business. A section left with one page takes that page's name. */
export function sectionsFor(biz: Biz, allowed: (need: Permission | "admin") => boolean): Section[] {
  const requests = (p: Page): Page => (p.href === "/admin/approvals" && !allowed("admin") ? { ...p, label: "My requests" } : p);
  return menu
    .map((s) => ({ ...s, pages: s.pages.filter((p) => (!p.only || p.only === biz) && (!p.need || allowed(p.need))).map(requests), all: s.pages.length }))
    .filter((s) => s.pages.length > 0)
    .map(({ all, ...s }) => {
      const [first] = s.pages;
      if (first.label === "My requests") return { ...s, label: first.label, short: first.label };
      // Someone who may open the cashbook and reports, but not bills.
      if (s.label === "Bills" && first.label !== "Bills") return { ...s, label: first.label, short: first.label, icon: first.icon };
      return all > 1 && s.pages.length === 1 && first.href !== "/admin/inventory" ? { ...s, label: first.label, short: first.label, icon: first.icon } : s;
    });
}

/** The phone's bottom bar has the first four; the rest are under More. */
export const quickCount = 4;

/** Approvals also raise a notification, so a section shows its highest count and not the sum. */
export const sectionCount = (s: Section, counts: Partial<Record<Count, number>> = {}) => Math.max(0, ...s.pages.map((p) => (p.count ? (counts[p.count] ?? 0) : 0)));
