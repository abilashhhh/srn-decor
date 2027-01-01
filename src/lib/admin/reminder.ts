import { translate, type Lang } from "@/lib/admin/i18n";
import { rupees } from "@/lib/admin/money";
import type { Settings } from "@/lib/admin/settings";

/** A polite payment reminder, ready for WhatsApp. Nothing is sent until someone presses send there. */
export function reminderText(s: Settings, c: { name: string; balance: number }) {
  const lang = s.billLang as Lang;
  const text = translate(lang, "Hello {name}, this is a reminder from {business}. Your balance is {amount}. Thank you.", { name: c.name, business: s.name, amount: rupees(c.balance) });
  return s.upi ? `${text}\nUPI: ${s.upi}` : text;
}
