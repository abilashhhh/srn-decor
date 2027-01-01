import type { K } from "@/lib/admin/i18n";

/*
 * Who may do what. Main Admins can do everything. Each staff account has a
 * list of these permissions; pages and every change check against it on the
 * server (see core.ts). Changes marked "asks an admin" never take effect
 * until an admin approves them, whatever the permissions say.
 */

export const businesses = ["decor", "scaff"] as const;
export type Biz = (typeof businesses)[number];
export const isBiz = (v: unknown): v is Biz => v === "decor" || v === "scaff";
export const bizName: Record<Biz, K> = { decor: "SRN Decorations", scaff: "SRN Scaffoldings" };
export const bizShort: Record<Biz, K> = { decor: "Decorations", scaff: "Scaffoldings" };

export const permissions = [
  { key: "inventory.view", label: "See stock", group: "Inventory", standard: true },
  { key: "inventory.change", label: "Ask to add or change stock (an admin approves)", group: "Inventory", standard: true },
  { key: "bookings.view", label: "See bookings and orders", group: "Bookings and orders", standard: true },
  { key: "bookings.create", label: "Create bookings and orders", group: "Bookings and orders", standard: true },
  { key: "bookings.status", label: "Send out and take back stock", group: "Bookings and orders", standard: true },
  { key: "bookings.change", label: "Ask to change, cancel or delete (an admin approves)", group: "Bookings and orders", standard: true },
  { key: "enquiries", label: "Add and answer enquiries", group: "Customers", standard: true },
  { key: "customers.view", label: "See customers", group: "Customers", standard: true },
  { key: "customers.money", label: "See what customers owe", group: "Customers", standard: false },
  { key: "billing.view", label: "See bills", group: "Billing", standard: false },
  { key: "billing.create", label: "Make and share bills", group: "Billing", standard: false },
  { key: "billing.change", label: "Ask to change, cancel or delete bills (an admin approves)", group: "Billing", standard: false },
  { key: "payments", label: "Record money received", group: "Billing", standard: false },
  { key: "attendance", label: "Mark attendance for today", group: "Employees", standard: false },
  { key: "cash", label: "See the cashbook and add expenses", group: "Money", standard: false },
  { key: "reports", label: "See reports", group: "Money", standard: false },
] as const satisfies { key: string; label: K; group: K; standard: boolean }[];

export type Permission = (typeof permissions)[number]["key"];
export const standardPermissions: Permission[] = permissions.filter((p) => p.standard).map((p) => p.key);
export const isPermission = (v: unknown): v is Permission => permissions.some((p) => p.key === v);

export type Role = "admin" | "staff";
export type FontSize = "s" | "m" | "l" | "xl";
export const fontSizes: { value: FontSize; label: K }[] = [
  { value: "s", label: "Small" },
  { value: "m", label: "Default" },
  { value: "l", label: "Large" },
  { value: "xl", label: "Extra large" },
];

export type User = {
  id: number;
  name: string;
  username: string;
  role: Role;
  business: Biz | "both";
  permissions: Permission[];
  lang: "en" | "ml";
  fontSize: FontSize;
  /** The business they had open last. */
  lastBusiness: Biz | null;
};

/** "admin" means Main Admins only. */
export function can(user: User, need: Permission | "admin") {
  return user.role === "admin" || (need !== "admin" && user.permissions.includes(need));
}

export function canUse(user: User, biz: Biz) {
  return user.role === "admin" || user.business === "both" || user.business === biz;
}
