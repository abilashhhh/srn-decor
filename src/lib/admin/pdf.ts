import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import { billNumber, type Settings } from "@/lib/admin/settings";
import { getPicture } from "@/lib/admin/inventory";
import { makeT, type Lang, type T } from "@/lib/admin/i18n";
import { rupees } from "@/lib/admin/money";
import type { Biz } from "@/lib/admin/permissions";
import type { Customer, LedgerEntry } from "@/lib/admin/customers";
import { lineIn, type Invoice, type InvoiceLine } from "@/lib/admin/billing";
import type { Order, Receipt } from "@/lib/admin/orders";
import type { Report } from "@/lib/admin/reports";
import { formatDay, formatRange } from "@/lib/dates";

/* Bills, receipts, statements and reports as A4 PDFs. Both scripts print correctly: the Malayalam font shapes its own conjuncts. */

const fontDir = path.join(process.cwd(), "src/assets/fonts");
const fontFiles = { en: "NotoSans-Regular", enBold: "NotoSans-Bold", ml: "NotoSansMalayalam-Regular", mlBold: "NotoSansMalayalam-Bold" } as const;
let fonts: Promise<Record<keyof typeof fontFiles, Buffer>> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all(Object.entries(fontFiles).map(async ([name, file]) => [name, await readFile(path.join(fontDir, `${file}.ttf`))] as const)).then(
    (list) => Object.fromEntries(list) as Record<keyof typeof fontFiles, Buffer>,
  ));

const M = 42; // page margin
const W = 595.28 - M * 2;
const ink = "#1c2120";
const grey = "#5d6664";
const line = "#d9dddc";

type Column = { title: string; width: number; align?: "left" | "right" };
type Options = { size?: number; bold?: boolean; colour?: string; width?: number; align?: "left" | "right" | "center" };

class Page {
  y = M;
  constructor(
    readonly doc: PDFKit.PDFDocument,
    readonly colour: string,
  ) {}

  private style(text: string, { size = 10, bold = false, colour = ink }: Options) {
    const malayalam = /[\u0d00-\u0d7f]/.test(text);
    return this.doc.font(`${malayalam ? "ml" : "en"}${bold ? "Bold" : ""}`).fontSize(malayalam ? size * 0.95 : size).fillColor(colour);
  }
  height(text: string, o: Options = {}) {
    return text ? this.style(text, o).heightOfString(text, { width: o.width ?? W }) : 0;
  }
  /** Writes at a place on the page; returns the height used. */
  at(text: string, x: number, y: number, o: Options = {}) {
    if (!text) return 0;
    const height = this.height(text, o);
    this.style(text, o).text(text, x, y, { width: o.width ?? W, align: o.align ?? "left" });
    return height;
  }
  /** Writes the next line and moves down. */
  put(text: string, o: Options = {}) {
    if (!text) return;
    this.room(this.height(text, o));
    this.y += this.at(text, M, this.y, o) + 2;
  }
  room(height: number) {
    if (this.y + height > this.doc.page.height - M - 14) {
      this.doc.addPage();
      this.y = M;
      return true;
    }
    return false;
  }
  rule(colour = line) {
    this.doc.moveTo(M, this.y).lineTo(M + W, this.y).lineWidth(0.7).strokeColor(colour).stroke();
  }
  table(columns: Column[], rows: string[][], size = 9.5) {
    const head = () => {
      const height = Math.max(...columns.map((c) => this.height(c.title, { size: size - 0.5, bold: true, width: c.width - 12 }))) + 10;
      this.doc.rect(M, this.y, W, height).fill(this.colour);
      let x = M;
      for (const c of columns) {
        this.at(c.title, x + 6, this.y + 5, { size: size - 0.5, bold: true, colour: "#ffffff", width: c.width - 12, align: c.align });
        x += c.width;
      }
      this.y += height;
    };
    this.room(60);
    head();
    for (const row of rows) {
      const height = Math.max(...row.map((cell, i) => this.height(cell, { size, width: columns[i].width - 12 }))) + 10;
      if (this.room(height)) head();
      let x = M;
      row.forEach((cell, i) => {
        this.at(cell, x + 6, this.y + 5, { size, width: columns[i].width - 12, align: columns[i].align });
        x += columns[i].width;
      });
      this.y += height;
      this.rule();
    }
  }
  /** Right-hand totals. */
  sums(rows: [label: string, value: string, strong?: boolean][]) {
    this.room(rows.length * 20 + 10);
    this.y += 8;
    for (const [name, value, strong] of rows) {
      const size = strong ? 12 : 10;
      if (strong) this.doc.rect(M + W - 250, this.y - 3, 250, 23).fill("#eef1f0");
      this.at(name, M + W - 244, this.y, { size, bold: strong, colour: strong ? ink : grey, width: 130 });
      this.at(value, M + W - 124, this.y, { size, bold: strong, width: 118, align: "right" });
      this.y += strong ? 25 : 18;
    }
  }
}

async function make(biz: Biz, s: Settings, title: string, draw: (page: Page) => void | Promise<void>): Promise<Uint8Array<ArrayBuffer>> {
  const files = await loadFonts();
  const doc = new PDFDocument({ size: "A4", margin: 0, bufferPages: true, info: { Title: title, Author: s.name } });
  for (const [name, data] of Object.entries(files)) doc.registerFont(name, data);
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<void>((resolve, reject) => doc.on("end", resolve).on("error", reject));
  const page = new Page(doc, s.colour);

  // Letterhead: logo and name on the left, contact details on the right.
  doc.rect(0, 0, 595.28, 8).fill(s.colour);
  page.y = 30;
  const saved = await getPicture("logo", biz);
  const logo = saved ? Buffer.from(saved.data) : biz === "decor" ? await readFile(path.join(process.cwd(), "public/brand/srn-logo.png")).catch(() => null) : null;
  let x = M;
  if (logo) {
    try {
      doc.image(logo, M, page.y, { fit: [58, 58] });
      x += 70;
    } catch {
      // WebP logos can't be printed; the name still identifies the business.
    }
  }
  const left = page.at(s.name, x, page.y + 4, { size: 18, bold: true, colour: s.colour, width: 270 });
  const addressHeight = page.at(s.address, x, page.y + 6 + left, { size: 9, colour: grey, width: 250 });
  const contact = [s.phone, s.email, s.gstin && `GSTIN ${s.gstin}`].filter(Boolean).join("\n");
  const right = page.at(contact, M + W - 180, page.y + 6, { size: 9.5, colour: ink, width: 180, align: "right" });
  page.y += Math.max(64, left + addressHeight + 10, right + 10);
  page.rule(s.colour);
  page.y += 14;

  await draw(page);

  const pages = doc.bufferedPageRange();
  for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(i);
    page.at(`${title}  ·  ${i + 1}/${pages.count}`, M, doc.page.height - 30, { size: 8, colour: grey, align: "center" });
  }
  doc.end();
  await done;
  return new Uint8Array(Buffer.concat(chunks));
}

/** Two blocks side by side: who it's for, and the numbers and dates. */
function heading(page: Page, title: string, to: { label: string; name: string; rest: string }, facts: [string, string][]) {
  page.put(title, { size: 16, bold: true });
  page.y += 6;
  const top = page.y;
  let y = top;
  y += page.at(to.label, M, y, { size: 9, colour: grey, width: 280 }) + 1;
  y += page.at(to.name, M, y, { size: 12, bold: true, width: 280 }) + 1;
  y += page.at(to.rest, M, y, { size: 9.5, width: 280 });
  let r = top;
  for (const [name, value] of facts) {
    if (!value) continue;
    page.at(name, M + W - 210, r, { size: 9.5, colour: grey, width: 90 });
    r += Math.max(15, page.at(value, M + W - 120, r, { size: 9.5, bold: true, width: 120, align: "right" }) + 3);
  }
  page.y = Math.max(y, r) + 14;
}

const nameIn = (lang: Lang, name: string, ml = "") => (lang === "ml" && ml) || name;

const qty = (n: number) => String(Number(n.toFixed(3)));

export function invoicePdf(biz: Biz, s: Settings, lang: Lang, v: Invoice, saved: InvoiceLine[]) {
  const t = makeT(lang);
  const lines = saved.map((l) => lineIn(lang, l));
  const number = billNumber(s.prefix, v.number);
  return make(biz, s, `${t("Bill")} ${number}`, (page) => {
    const balance = v.total - v.paid;
    const state = v.state === "paid" ? t("Paid") : v.state === "partial" ? t("Part paid") : v.state === "unpaid" ? t("Not paid") : v.state === "cancelled" ? t("Cancelled") : t("DELETED");
    heading(page, s.gstin && v.tax ? t("Tax invoice") : t("Bill"), { label: t("Bill to"), name: nameIn(lang, v.customer, v.customerMl), rest: [v.phone, v.address].filter(Boolean).join("\n") }, [
      [t("Bill number"), number], [t("Bill date"), formatDay(v.date)], [t("Payment"), state],
    ]);
    page.table(
      [
        { title: "#", width: 28 }, { title: t("Description"), width: W - 28 - 80 - 90 - 100 }, { title: t("Quantity"), width: 80, align: "right" },
        { title: t("Rate"), width: 90, align: "right" }, { title: t("Amount"), width: 100, align: "right" },
      ],
      lines.map((l, i) => [String(i + 1), l.description, `${qty(l.qty)} ${l.unit}`.trim(), rupees(l.rate), rupees(l.amount)]),
    );
    const rows: [string, string, boolean?][] = [[t("Subtotal"), rupees(v.subtotal)]];
    if (v.discount) rows.push([t("Discount"), rupees(-v.discount)]);
    if (v.extra) rows.push([v.extraLabel || t("Extra charges"), rupees(v.extra)]);
    if (v.tax) rows.push([`${t("Tax")} (${v.taxRate}%)`, rupees(v.tax)]);
    rows.push([t("Grand total"), rupees(v.total), true]);
    if (v.state !== "cancelled" && v.state !== "deleted") rows.push([t("Amount paid"), rupees(v.paid)], [t("Balance due"), rupees(balance), true]);
    page.sums(rows);

    page.y += 10;
    const how = [s.upi && `${t("UPI")}: ${s.upi}`, s.bank].filter(Boolean).join("\n");
    for (const [name, text] of [[t("Notes"), v.notes], [balance > 0 ? t("How to pay") : "", balance > 0 ? how : ""], [t("Terms"), s.terms]]) {
      if (!text) continue;
      page.put(name, { size: 9, bold: true, colour: grey });
      page.put(text, { size: 9.5, width: W * 0.75 });
      page.y += 6;
    }
    if (v.state === "cancelled" || v.state === "deleted") {
      page.doc.save().rotate(-30, { origin: [297, 420] }).opacity(0.14);
      page.at(state, M, 380, { size: 70, bold: true, colour: "#b3261e", align: "center" });
      page.doc.restore();
    }
  });
}

/** Proof of a dispatch or return, with room for both signatures. */
export function receiptPdf(biz: Biz, s: Settings, lang: Lang, r: Receipt, order: Order, held: { name: string; nameMl?: string; unit: string; held: number }[]) {
  const t = makeT(lang);
  const title = r.kind === "dispatch" ? t("Dispatch receipt") : t("Return receipt");
  const number = `${s.prefix}-R${String(r.number).padStart(4, "0")}`;
  return make(biz, s, `${title} ${number}`, (page) => {
    heading(page, title, { label: t("Customer"), name: order.customer, rest: [order.phone, order.site && `${t("Site")}: ${order.site}`].filter(Boolean).join("\n") }, [
      [t("Receipt number"), number], [t("Date"), formatDay(r.date)], [t("Order"), `#${order.id}`], [t("Return by"), r.kind === "dispatch" ? formatDay(order.due) : ""], [t("Vehicle or driver"), r.vehicle],
    ]);
    const back = r.kind === "return";
    page.table(
      [
        { title: "#", width: 28 }, { title: t("Item"), width: W - 28 - 90 - (back ? 160 : 0) }, { title: back ? t("Returned") : t("Quantity"), width: 90, align: "right" },
        ...(back ? [{ title: t("Damaged"), width: 80, align: "right" as const }, { title: t("Missing"), width: 80, align: "right" as const }] : []),
      ],
      r.lines.map((l, i) => [String(i + 1), nameIn(lang, l.name, l.nameMl), `${l.qty} ${l.unit}`, ...(back ? [String(l.damaged || "–"), String(l.missing || "–")] : [])]),
    );
    page.y += 12;
    const left = held.filter((h) => h.held > 0);
    page.put(`${t("With the customer now")}: ${left.length ? left.map((h) => `${nameIn(lang, h.name, h.nameMl)} ${h.held} ${h.unit}`).join(", ") : t("nothing")}`, { size: 10, bold: true });
    page.put(r.note, { size: 9.5 });
    page.room(90);
    page.y += 56;
    for (const [x, who] of [[M, s.name], [M + W - 200, t("Customer's signature")]] as const) {
      page.doc.moveTo(x, page.y).lineTo(x + 200, page.y).lineWidth(0.7).strokeColor(grey).stroke();
      page.at(who, x, page.y + 4, { size: 9, colour: grey, width: 200 });
    }
  });
}

export function statementPdf(biz: Biz, s: Settings, lang: Lang, c: Customer, entries: LedgerEntry[]) {
  const t = makeT(lang);
  const methods: Record<string, string> = { cash: t("Cash"), upi: t("UPI"), bank: t("Bank transfer") };
  return make(biz, s, `${t("Account statement")} · ${c.name}`, (page) => {
    heading(page, t("Account statement"), { label: t("Customer"), name: nameIn(lang, c.name, c.nameMl), rest: [c.phone, c.address].filter(Boolean).join("\n") }, [
      [t("Total billed"), rupees(c.billed)], [t("Total paid"), rupees(c.received)], [c.balance < 0 ? t("Advance") : t("Balance due"), rupees(Math.abs(c.balance))],
    ]);
    page.table(
      [
        { title: t("Date"), width: 90 }, { title: t("Details"), width: W - 90 - 300 }, { title: t("Billed"), width: 100, align: "right" }, { title: t("Paid"), width: 100, align: "right" },
        { title: t("Balance"), width: 100, align: "right" },
      ],
      entries.map((e) => [
        formatDay(e.date), e.kind === "bill" ? `${t("Bill")} ${billNumber(s.prefix, Number(e.label))}` : `${methods[e.method]} ${e.note}`.trim(),
        e.kind === "bill" ? rupees(e.amount) : "", e.kind === "payment" ? rupees(-e.amount) : "", rupees(e.balance),
      ]),
    );
  });
}

export const categoryName = (t: T, name: string) => t(name as Parameters<T>[0]);

/** The report's figures, in the same order for the PDF and the Excel file. */
export function reportRows(t: T, r: Report): [string, number][] {
  return [
    [t("Money collected"), r.collected], [t("Bills made"), r.billed], [t("Outstanding now"), r.outstandingTotal], [t("Wages paid"), r.wages], [t("Expenses"), r.expenses],
    [t("Of these, for stock"), r.stockExpenses], [t("Left after wages and expenses"), r.collected - r.wages - r.expenses],
  ];
}

export function reportPdf(biz: Biz, s: Settings, t: T, r: Report, from: string, to: string) {
  return make(biz, s, `${t("Report")} ${formatRange(from, to)}`, (page) => {
    page.put(t("Report"), { size: 16, bold: true });
    page.put(formatRange(from, to), { size: 11, colour: grey });
    page.y += 8;
    const two = [{ title: t("Summary"), width: W - 150 }, { title: t("Amount"), width: 150, align: "right" as const }];
    page.table(two, reportRows(t, r).map(([name, n]) => [name, rupees(n)]));
    page.y += 18;
    if (r.categories.length) {
      page.table([{ ...two[0], title: t("Expenses") }, two[1]], r.categories.map((c) => [categoryName(t, c.name), rupees(c.amount)]));
      page.y += 18;
    }
    if (r.daily.length) {
      page.table(
        [{ title: t("Day"), width: W - 330 }, { title: t("Collected"), width: 110, align: "right" }, { title: t("Expenses"), width: 110, align: "right" }, { title: t("Wages"), width: 110, align: "right" }],
        r.daily.map((d) => [formatDay(d.date), rupees(d.collected), rupees(d.expenses), rupees(d.wages)]),
      );
      page.y += 18;
    }
    if (r.outstanding.length) {
      page.table(
        [{ title: t("Who owes"), width: W - 330 }, { title: t("Phone"), width: 110 }, { title: t("Since"), width: 110 }, { title: t("Amount"), width: 110, align: "right" }],
        r.outstanding.map((o) => [o.name, o.phone, formatDay(o.since), rupees(o.due)]),
      );
    }
  });
}

