import "server-only";
import { getDb } from "@/lib/db/client";
import { siteConfig } from "@/config/site";
import type { Biz } from "@/lib/admin/permissions";

/* Each business's own details, as printed on its bills and receipts. */

export const settingKeys = ["name", "address", "phone", "email", "gstin", "prefix", "upi", "bank", "terms", "taxRate", "colour", "billLang"] as const;
export type Settings = Record<(typeof settingKeys)[number], string> & { logo: string | null };

const { address: a } = siteConfig;
const standard: Record<Biz, Omit<Settings, "logo">> = {
  decor: {
    name: siteConfig.name, address: [a.locality, `${a.district} ${a.postalCode}`, a.region].filter(Boolean).join(", "), phone: siteConfig.phone, email: siteConfig.email,
    gstin: "", prefix: "SRN-D", upi: "", bank: "", terms: "", taxRate: "0", colour: "#173c32", billLang: "en",
  },
  scaff: {
    name: "SRN Scaffoldings", address: [a.locality, `${a.district} ${a.postalCode}`, a.region].filter(Boolean).join(", "), phone: "", email: "",
    gstin: "", prefix: "SRN-S", upi: "", bank: "", terms: "", taxRate: "0", colour: "#1d4e89", billLang: "en",
  },
};

export async function getSettings(biz: Biz): Promise<Settings> {
  const db = await getDb();
  const [saved, logo] = await db.batch(
    [
      { sql: "SELECT key, value FROM settings WHERE business = ?", args: [biz] },
      { sql: "SELECT updated_at FROM pictures WHERE kind = 'logo' AND ref = ?", args: [biz] },
    ],
    "read",
  );
  return {
    ...standard[biz],
    ...Object.fromEntries(saved.rows.map((r) => [String(r.key), String(r.value)])),
    logo: logo.rows[0] ? String(logo.rows[0].updated_at) : null,
  };
}

/** "SRN-D-0042" */
export const billNumber = (prefix: string, number: number) => `${prefix}-${String(number).padStart(4, "0")}`;
