/* Money is kept in paise. These turn it into ₹ text and back; safe in the browser too. */

const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 125000 → "₹1,250"; 250 → "₹2.50" */
export function rupees(paise: number) {
  const value = Math.abs(paise) / 100;
  return `${paise < 0 ? "−" : ""}₹${(paise % 100 ? exact : whole).format(value)}`;
}

/** The plain number for a form field: 125050 → "1250.5" */
export const toInput = (paise: number) => (paise ? String(paise / 100) : "");

/** "1,250.50" → 125050. NaN when it isn't an amount. */
export function toPaise(text: string) {
  const clean = text.replace(/[₹,\s]/g, "");
  if (clean === "") return 0;
  return /^\d{1,9}(\.\d{1,2})?$/.test(clean) ? Math.round(Number(clean) * 100) : NaN;
}

export type BillLine = { qty: number; rate: number };

/** The one place bill totals are worked out: the form preview and the saved bill both use it. */
export function billTotals(lines: BillLine[], { discount = 0, extra = 0, taxRate = 0 }) {
  const amounts = lines.map((l) => Math.round(l.qty * l.rate));
  const subtotal = amounts.reduce((a, b) => a + b, 0);
  const taxable = subtotal - discount + extra;
  const tax = Math.round((Math.max(0, taxable) * taxRate) / 100);
  return { amounts, subtotal, taxable, tax, total: taxable + tax };
}
