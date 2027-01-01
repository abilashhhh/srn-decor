import { BarChart3, Bell, Boxes, CalendarCheck, CheckSquare, ClipboardList, Clock, History, Inbox, LayoutDashboard, ReceiptText, Settings, Trash2, Truck, UsersRound, Wallet, Contact, type LucideIcon } from "lucide-react";
import type { K } from "@/lib/admin/i18n";
import type { Biz, Permission } from "@/lib/admin/permissions";

export type NavItem = { href: string; label: K; short: K; icon: LucideIcon; need?: Permission | "admin"; only?: Biz; count?: "enquiries" | "approvals" | "unread"; quick?: boolean };

/** Every section, in order. `quick` ones can sit in the phone's bottom bar; the rest are under More. */
export const nav: NavItem[] = [
  { href: "/admin", label: "Dashboard", short: "Home", icon: LayoutDashboard, quick: true },
  { href: "/admin/inventory", label: "Inventory", short: "Stock", icon: Boxes, need: "inventory.view", quick: true },
  { href: "/admin/bookings", label: "Bookings", short: "Bookings", icon: ClipboardList, need: "bookings.view", only: "decor", quick: true },
  { href: "/admin/orders", label: "Orders", short: "Orders", icon: Truck, need: "bookings.view", only: "scaff", quick: true },
  { href: "/admin/bills", label: "Bills", short: "Bills", icon: ReceiptText, need: "billing.view", quick: true },
  { href: "/admin/availability", label: "Availability", short: "Free", icon: CalendarCheck, need: "inventory.view", only: "decor" },
  { href: "/admin/customers", label: "Customers", short: "Customers", icon: Contact, need: "customers.view", quick: true },
  { href: "/admin/enquiries", label: "Enquiries", short: "Enquiries", icon: Inbox, need: "enquiries", count: "enquiries", quick: true },
  { href: "/admin/attendance", label: "Attendance", short: "Attendance", icon: Clock, need: "attendance" },
  { href: "/admin/employees", label: "Employees and wages", short: "Employees", icon: UsersRound, need: "admin" },
  { href: "/admin/cashbook", label: "Cashbook", short: "Cashbook", icon: Wallet, need: "cash" },
  { href: "/admin/reports", label: "Reports", short: "Reports", icon: BarChart3, need: "reports" },
  { href: "/admin/approvals", label: "Approvals", short: "Approvals", icon: CheckSquare, count: "approvals" },
  { href: "/admin/activity", label: "Activity", short: "Activity", icon: History, need: "admin" },
  { href: "/admin/deleted", label: "Deleted records", short: "Deleted", icon: Trash2, need: "admin" },
  { href: "/admin/notifications", label: "Notifications", short: "Notifications", icon: Bell, count: "unread" },
  { href: "/admin/settings", label: "Settings", short: "Settings", icon: Settings },
];

export function sectionsFor(biz: Biz, allowed: (need: Permission | "admin") => boolean) {
  return nav.filter((n) => (!n.only || n.only === biz) && (!n.need || allowed(n.need)));
}
