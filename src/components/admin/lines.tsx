"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AlertTriangle, ChevronDown, Loader2, Minus, PencilLine, Plus, Trash2 } from "lucide-react";
import { availabilityFor } from "@/app/admin/actions";
import { ActionForm, Choose, Count, Field, Money, PayMethod, Reason, Submit, TextArea } from "@/components/admin/forms";
import { useAdmin, useT } from "@/components/admin/i18n";
import { SearchBox } from "@/components/admin/search";
import { adminButton, input, label } from "@/components/admin/ui";
import { billTotals, rupees, toInput, toPaise } from "@/lib/admin/money";
import { buildIndex, search } from "@/lib/admin/search";
import { cn } from "@/lib/utils";

/* The bigger forms: a customer, some dates, and a list of items found by searching. */

export type CustomerChoice = { id: number; name: string; nameMl: string; aliases: string; phone: string };
export type ItemChoice = { id: number; name: string; nameMl: string; aliases: string; category: string; unit: string; free: number; rate: number };

const customerIndex = (c: CustomerChoice) => buildIndex([c.name, c.nameMl, c.aliases, c.phone]);
const itemIndex = (i: ItemChoice) => buildIndex([i.name, i.nameMl, i.aliases, i.category]);

/** Type a name: pick someone already saved, or carry on and they are added. */
export function CustomerField({ customers, value, required }: { customers: CustomerChoice[]; value?: { id: number | null; name: string; phone: string }; required?: boolean }) {
  const t = useT();
  const [chosen, setChosen] = useState(value?.id ?? null);
  const [name, setName] = useState(value?.name ?? "");
  const [phone, setPhone] = useState(value?.phone ?? "");
  const [open, setOpen] = useState(false);
  const indexed = useMemo(() => customers.map((c) => ({ c, index: customerIndex(c) })), [customers]);
  const matches = open && name.trim() && !chosen ? search(indexed, name, (x) => x.index).slice(0, 6) : [];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="customerId" value={chosen ?? ""} />
      <div className="relative">
        <Field
          name="clientName"
          label={t("Customer")}
          value={name}
          required={required}
          autoComplete="off"
          placeholder={t("Type a name or phone number")}
          hint={chosen ? undefined : name.trim() && !matches.length ? t("New customer: will be saved for next time.") : undefined}
          onChange={(e) => { setName(e.target.value); setChosen(null); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
        />
        {matches.length > 0 && (
          <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-xl border border-hair bg-surface shadow-lift">
            {matches.map(({ c }) => (
              <li key={c.id}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { setChosen(c.id); setName(c.name); setPhone(c.phone); setOpen(false); }}
                  className="flex min-h-12 w-full flex-col justify-center px-4 py-2 text-left hover:bg-tint"
                >
                  <span className="font-medium">{c.name}{c.nameMl && ` · ${c.nameMl}`}</span>
                  {c.phone && <span className="text-[0.875rem] text-fg-2">{c.phone}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Field name="clientPhone" label={t("Phone")} type="tel" autoComplete="off" value={phone} onChange={(e) => setPhone(e.target.value)} />
    </div>
  );
}

/** A dropdown of every item, with a search box inside. Choosing one adds it to the list. */
function AddItem({ items, used, onAdd, freeOf }: { items: ItemChoice[]; used: number[]; onAdd: (item: ItemChoice) => void; freeOf?: (id: number) => number | null }) {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const indexed = useMemo(() => items.map((item) => ({ item, index: itemIndex(item) })), [items]);
  const found = open ? search(indexed, query, (x) => x.index).filter((x) => !used.includes(x.item.id)) : [];
  const close = () => { setOpen(false); setQuery(""); };
  const pick = (item: ItemChoice) => { onAdd(item); close(); trigger.current?.focus(); };

  useEffect(() => {
    if (!open) return;
    root.current?.scrollIntoView({ block: "nearest" });
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) { setOpen(false); setQuery(""); } };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <div ref={root} className="scroll-mt-20 scroll-mb-28" onKeyDown={(e) => { if (e.key === "Escape" && open) { close(); trigger.current?.focus(); } }}>
      <button ref={trigger} type="button" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))} className={cn(input, "flex items-center justify-between gap-3 text-left text-fg-2")}>
        {t("Choose an item")}
        <ChevronDown className={cn("size-5 shrink-0 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div className="mt-2 overflow-hidden rounded-xl border border-edge/60 bg-surface shadow-lift">
          <div className="border-b border-hair p-2">
            {/* On a phone the keyboard would cover the list, so it waits for a tap. */}
            <SearchBox value={query} onChange={setQuery} placeholder={t("Search in English or Malayalam")} autoFocus={window.matchMedia("(pointer: fine)").matches} onEnter={() => query.trim() && found[0] && pick(found[0].item)} />
          </div>
          <ul className="max-h-80 divide-y divide-hair overflow-y-auto overscroll-contain">
            {found.map(({ item }) => {
              const free = freeOf ? freeOf(item.id) : item.free;
              return (
                <li key={item.id}>
                  <button type="button" onClick={() => pick(item)} className="flex min-h-13 w-full items-center justify-between gap-3 px-4 py-2 text-left hover:bg-tint">
                    <span className="min-w-0">
                      <span className="block font-medium break-words">{item.name}</span>
                      {item.nameMl && <span className="block text-[0.875rem] text-fg-2">{item.nameMl}</span>}
                    </span>
                    <span className={cn("shrink-0 text-[0.875rem]", free === 0 ? "text-danger" : "text-fg-2")}>{free !== null && t("{n} free", { n: free })}</span>
                  </button>
                </li>
              );
            })}
            {!found.length && <li className="px-4 py-3 text-fg-2">{t("Nothing found.")}</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

const box = "rounded-xl border border-edge/60 bg-surface";

/** − 12 +, and typing works too. */
function Stepper({ value, onChange, name }: { value: number; onChange: (n: number) => void; name: string }) {
  const t = useT();
  return (
    <div className={cn(box, "flex items-center")}>
      <button type="button" aria-label={t("Fewer")} onClick={() => onChange(Math.max(1, value - 1))} className="flex size-11 items-center justify-center text-fg-2">
        <Minus className="size-5" />
      </button>
      <input
        aria-label={name}
        type="number"
        inputMode="numeric"
        min={1}
        value={value || ""}
        onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(Math.max(0, Math.floor(Number(e.target.value)) || 0))}
        className="w-16 bg-transparent text-center font-semibold tabular-nums outline-none"
      />
      <button type="button" aria-label={t("More")} onClick={() => onChange(value + 1)} className="flex size-11 items-center justify-center text-fg-2">
        <Plus className="size-5" />
      </button>
    </div>
  );
}

const Bin = ({ onClick }: { onClick: () => void }) => {
  const t = useT();
  return (
    <button type="button" aria-label={t("Remove")} onClick={onClick} className="flex size-11 shrink-0 items-center justify-center rounded-xl text-fg-2 hover:bg-tint hover:text-danger">
      <Trash2 className="size-5" />
    </button>
  );
};

/* ------------------------------------------------------------------ */

type Customer = { id: number | null; name: string; phone: string };
type PickedLine = { itemId: number; qty: number; rate?: string };

/** Staff changes wait for an admin, so the form says so and asks why. */
function AskFirst({ asks }: { asks: boolean }) {
  const t = useT();
  if (!asks) return null;
  return (
    <div className="space-y-3 rounded-xl bg-warn-soft p-4">
      <p className="text-[0.9375rem] font-medium text-gold-ink">{t("An admin has to approve this change first.")}</p>
      <Reason />
    </div>
  );
}

export type BookingDefaults = { id?: number; title?: string; customer?: Customer; venue?: string; start?: string; end?: string; notes?: string; enquiryId?: number | null; lines?: PickedLine[] };

/** Decorations: reserve stock for an event, checked against those dates as you go. */
export function BookingForm({ items, customers, booking, asks = false }: { items: ItemChoice[]; customers: CustomerChoice[]; booking?: BookingDefaults; asks?: boolean }) {
  const t = useT();
  const [start, setStart] = useState(booking?.start ?? "");
  const [end, setEnd] = useState(booking?.end ?? "");
  const [lines, setLines] = useState<PickedLine[]>(booking?.lines ?? []);
  const [free, setFree] = useState<Record<number, number> | null>(null);
  const [checking, startChecking] = useTransition();
  const ready = Boolean(start && end && end >= start);

  // Look up free stock whenever the dates change.
  useEffect(() => {
    if (!start || !end || end < start) return;
    let stale = false;
    startChecking(async () => {
      const result = await availabilityFor(start, end, booking?.id ?? 0);
      if (!stale) setFree(result);
    });
    return () => { stale = true; };
  }, [start, end, booking?.id]);

  const freeOf = (id: number) => (ready && free ? (free[id] ?? 0) : null);

  return (
    <ActionForm
      op={booking?.id ? "booking.update" : "booking.create"}
      values={{ id: booking?.id, enquiryId: booking?.enquiryId, items: JSON.stringify(lines.map(({ itemId, qty }) => ({ itemId, qty }))) }}
      className="space-y-5"
    >
      <Field name="title" label={t("Event")} defaultValue={booking?.title} placeholder={t("e.g. Anjali & Vishnu, wedding")} />
      <div className="grid grid-cols-2 gap-3">
        <Field name="start" label={t("From")} type="date" value={start} onChange={(e) => { setStart(e.target.value); if (!end || end < e.target.value) setEnd(e.target.value); }} />
        <Field name="end" label={t("Until")} type="date" value={end} min={start} onChange={(e) => setEnd(e.target.value)} />
      </div>
      <CustomerField customers={customers} value={booking?.customer} />
      <Field name="venue" label={t("Venue")} defaultValue={booking?.venue} />

      <div>
        <p className={label}>
          {t("Items")} {checking && <Loader2 className="ml-1 inline size-4 animate-spin" />}
        </p>
        {lines.length > 0 && (
          <ul className="mb-3 space-y-2">
            {lines.map((line) => {
              const item = items.find((i) => i.id === line.itemId);
              const left = freeOf(line.itemId);
              const short = left !== null && line.qty > left;
              const set = (qty: number) => setLines(lines.map((l) => (l.itemId === line.itemId ? { ...l, qty } : l)));
              return (
                <li key={line.itemId} className={cn(box, "p-3", short && "border-danger")}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 pt-2 font-medium break-words">{item?.name ?? `#${line.itemId}`}</span>
                    <Bin onClick={() => setLines(lines.filter((l) => l.itemId !== line.itemId))} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <Stepper name={`${item?.name}: ${t("Quantity")}`} value={line.qty} onChange={set} />
                    {left !== null && (
                      <span className={cn("flex items-center gap-1 text-[0.875rem]", short ? "font-medium text-danger" : "text-fg-2")}>
                        {short && <AlertTriangle className="size-4" />}
                        {t("{n} free on these dates", { n: left })}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <AddItem items={items} used={lines.map((l) => l.itemId)} freeOf={freeOf} onAdd={(item) => setLines([...lines, { itemId: item.id, qty: 1 }])} />
      </div>

      <TextArea name="notes" label={t("Notes")} defaultValue={booking?.notes} />
      <AskFirst asks={asks} />
      <Submit>{asks ? t("Send for approval") : booking?.id ? t("Save") : t("Reserve stock")}</Submit>
    </ActionForm>
  );
}

/* ------------------------------------------------------------------ */

export type OrderDefaults = { id?: number; customer?: Customer; site?: string; start?: string; due?: string; notes?: string; lines?: PickedLine[] };

/** Scaffoldings: who wants what, where, and until when. */
export function OrderForm({ items, customers, order, asks = false }: { items: ItemChoice[]; customers: CustomerChoice[]; order: OrderDefaults; asks?: boolean }) {
  const t = useT();
  const [lines, setLines] = useState<PickedLine[]>(order.lines ?? []);
  const change = (itemId: number, patch: Partial<PickedLine>) => setLines(lines.map((l) => (l.itemId === itemId ? { ...l, ...patch } : l)));
  return (
    <ActionForm
      op={order.id ? "order.update" : "order.create"}
      values={{ id: order.id, items: JSON.stringify(lines.map((l) => ({ itemId: l.itemId, qty: l.qty, rate: l.rate ?? "" }))) }}
      className="space-y-5"
    >
      <CustomerField customers={customers} value={order.customer} required />
      <Field name="site" label={t("Site")} defaultValue={order.site} placeholder={t("Where the equipment will be")} />
      <div className="grid grid-cols-2 gap-3">
        <Field name="start" label={t("From")} type="date" defaultValue={order.start} />
        <Field name="due" label={t("Return by")} type="date" defaultValue={order.due} />
      </div>
      <div>
        <p className={label}>{t("Items")}</p>
        {lines.length > 0 && (
          <ul className="mb-3 space-y-2">
            {lines.map((line) => {
              const item = items.find((i) => i.id === line.itemId);
              return (
                <li key={line.itemId} className={cn(box, "p-3")}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 pt-2 font-medium break-words">{item?.name ?? `#${line.itemId}`}</span>
                    <Bin onClick={() => setLines(lines.filter((l) => l.itemId !== line.itemId))} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <Stepper name={`${item?.name}: ${t("Quantity")}`} value={line.qty} onChange={(qty) => change(line.itemId, { qty })} />
                      <p className={cn("mt-1 text-[0.875rem]", item && line.qty > item.free ? "text-gold-ink" : "text-fg-2")}>{t("{n} available now", { n: item?.free ?? 0 })}</p>
                    </div>
                    <label className="w-36">
                      <span className="mb-1 block text-[0.875rem] text-fg-2">{t("Rent per day")} (₹)</span>
                      <input inputMode="decimal" value={line.rate ?? ""} placeholder="0" onChange={(e) => change(line.itemId, { rate: e.target.value })} className={input} />
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <AddItem items={items} used={lines.map((l) => l.itemId)} onAdd={(item) => setLines([...lines, { itemId: item.id, qty: 1, rate: toInput(item.rate) }])} />
      </div>
      <TextArea name="notes" label={t("Notes")} defaultValue={order.notes} />
      <AskFirst asks={asks} />
      <Submit>{asks ? t("Send for approval") : order.id ? t("Save") : t("Create order")}</Submit>
    </ActionForm>
  );
}

/* ------------------------------------------------------------------ */

export type TripLine = { itemId: number; name: string; unit: string; max: number; free?: number };

/** What goes on this truck. Starts with everything still waiting. */
export function DispatchForm({ orderId, lines, date }: { orderId: number; lines: TripLine[]; date: string }) {
  const t = useT();
  const [qty, setQty] = useState<Record<number, string>>(() => Object.fromEntries(lines.map((l) => [l.itemId, String(Math.max(0, Math.min(l.max, l.free ?? l.max)))])));
  return (
    <ActionForm op="order.dispatch" values={{ id: orderId, lines: JSON.stringify(lines.map((l) => ({ itemId: l.itemId, qty: Number(qty[l.itemId]) || 0 }))) }}>
      <ul className="space-y-3">
        {lines.map((l) => (
          <li key={l.itemId} className="flex items-center justify-between gap-3">
            <span className="min-w-0">
              <span className="block font-medium break-words">{l.name}</span>
              <span className="block text-[0.875rem] text-fg-2">{t("{n} to send, {free} available", { n: l.max, free: l.free ?? 0 })}</span>
            </span>
            <input aria-label={l.name} type="number" inputMode="numeric" min={0} max={l.max} value={qty[l.itemId]} onFocus={(e) => e.target.select()} onChange={(e) => setQty({ ...qty, [l.itemId]: e.target.value })} className={cn(input, "w-24 shrink-0 text-center font-semibold")} />
          </li>
        ))}
      </ul>
      <TripFields date={date} />
      <Submit>{t("Send out")}</Submit>
    </ActionForm>
  );
}

function TripFields({ date }: { date: string }) {
  const t = useT();
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Field name="date" label={t("Date")} type="date" defaultValue={date} max={date} />
      <Field name="vehicle" label={t("Vehicle or driver")} />
      <Field name="note" label={t("Notes")} />
    </div>
  );
}

type Back = { returned: string; damaged: string; missing: string };

/** Counting stock back in. `all` (events) expects everything now; otherwise it can come back in parts. */
export function ReturnForm({ op, id, lines, date, all = false }: { op: "booking.return" | "order.return"; id: number; lines: TripLine[]; date: string; all?: boolean }) {
  const t = useT();
  const [back, setBack] = useState<Record<number, Back>>(() => Object.fromEntries(lines.map((l) => [l.itemId, { returned: all ? String(l.max) : "", damaged: "", missing: "" }])));
  const n = (v: string) => Math.floor(Number(v)) || 0;
  const cell = (l: TripLine, key: keyof Back, text: string) => (
    <label className="min-w-0 flex-1">
      <span className="mb-1 block text-[0.875rem] text-fg-2">{text}</span>
      <input aria-label={`${l.name}: ${text}`} type="number" inputMode="numeric" min={0} max={l.max} placeholder="0" value={back[l.itemId][key]} onFocus={(e) => e.target.select()} onChange={(e) => setBack({ ...back, [l.itemId]: { ...back[l.itemId], [key]: e.target.value } })} className={cn(input, "px-2 text-center font-semibold")} />
    </label>
  );
  return (
    <ActionForm
      op={op}
      values={{ id, lines: JSON.stringify(lines.map((l) => ({ itemId: l.itemId, returned: n(back[l.itemId].returned), damaged: n(back[l.itemId].damaged), ...(!all && { missing: n(back[l.itemId].missing) }) }))) }}
    >
      <p className="text-[0.9375rem] text-fg-2">{all ? t("Anything you don't count as returned is recorded as missing.") : t("Count only what came back now. The rest stays with the customer.")}</p>
      {!all && (
        <button type="button" onClick={() => setBack(Object.fromEntries(lines.map((l) => [l.itemId, { returned: String(l.max), damaged: "", missing: "" }])))} className={adminButton({ variant: "secondary", size: "sm" })}>
          {t("Everything came back")}
        </button>
      )}
      <ul className="divide-y divide-hair">
        {lines.map((l) => (
          <li key={l.itemId} className="py-3">
            <p className="mb-2 flex justify-between gap-3 font-medium">
              <span className="min-w-0 break-words">{l.name}</span>
              <span className="shrink-0 text-fg-2">{t("{n} out", { n: l.max })}</span>
            </p>
            <div className="flex gap-2">
              {cell(l, "returned", t("Returned"))}
              {cell(l, "damaged", t("Of these, damaged"))}
              {!all && cell(l, "missing", t("Missing"))}
            </div>
          </li>
        ))}
      </ul>
      {!all && <TripFields date={date} />}
      <Submit>{t("Take back")}</Submit>
    </ActionForm>
  );
}

/* ------------------------------------------------------------------ */

export type BillLineDraft = { itemId: number | null; description: string; qty: string; unit: string; rate: string };
export type BillDefaults = {
  id?: number; customer?: Customer; date: string; bookingId?: number | null; orderId?: number | null; lines: BillLineDraft[]; discount?: string; extra?: string; extraLabel?: string; taxRate?: string; notes?: string;
};

/** A bill, adding itself up as you type. */
export function BillForm({ items, customers, bill, asks = false, canTakeMoney = false }: { items: ItemChoice[]; customers: CustomerChoice[]; bill: BillDefaults; asks?: boolean; canTakeMoney?: boolean }) {
  const t = useT();
  const { biz } = useAdmin();
  const [lines, setLines] = useState(() => bill.lines.map((l, i) => ({ ...l, key: i })));
  const [more, setMore] = useState({ discount: bill.discount ?? "", extra: bill.extra ?? "", taxRate: bill.taxRate ?? "" });
  const [paidNow, setPaidNow] = useState("");
  const add = (line: Partial<BillLineDraft>) => setLines([...lines, { itemId: null, description: "", qty: "1", unit: "", rate: "", ...line, key: Date.now() }]);
  const change = (key: number, patch: Partial<BillLineDraft>) => setLines(lines.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const paise = (v: string) => toPaise(v) || 0;
  const sums = billTotals(lines.map((l) => ({ qty: Number(l.qty) || 0, rate: paise(l.rate) })), { discount: paise(more.discount), extra: paise(more.extra), taxRate: Number(more.taxRate) || 0 });
  const extras = Boolean(bill.discount || bill.extra || Number(bill.taxRate));

  return (
    <ActionForm
      op={bill.id ? "invoice.update" : "invoice.create"}
      values={{
        id: bill.id, bookingId: bill.bookingId, orderId: bill.orderId,
        lines: JSON.stringify(lines.map((l) => ({ itemId: l.itemId, description: l.description, qty: Number(l.qty) || 0, unit: l.unit, rate: l.rate }))),
      }}
      className="space-y-5"
    >
      <CustomerField customers={customers} value={bill.customer} required />
      <Field name="date" label={t("Bill date")} type="date" defaultValue={bill.date} className="sm:max-w-60" />

      <div>
        <p className={label}>{t("Items")}</p>
        {lines.length > 0 && (
          <ul className="mb-3 space-y-2">
            {lines.map((line, i) => (
              <li key={line.key} className={cn(box, "p-3")}>
                <div className="flex items-start gap-2">
                  <input aria-label={t("Description")} placeholder={t("Description")} value={line.description} onChange={(e) => change(line.key, { description: e.target.value })} className={input} />
                  <Bin onClick={() => setLines(lines.filter((l) => l.key !== line.key))} />
                </div>
                <div className="mt-2 grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                  <label className="min-w-0">
                    <span className="mb-1 block text-[0.875rem] text-fg-2">{t("Quantity")} {line.unit && `(${line.unit})`}</span>
                    <input inputMode="decimal" value={line.qty} onFocus={(e) => e.target.select()} onChange={(e) => change(line.key, { qty: e.target.value })} className={input} />
                  </label>
                  <label className="min-w-0">
                    <span className="mb-1 block text-[0.875rem] text-fg-2">{t("Price each")} (₹)</span>
                    <input inputMode="decimal" value={line.rate} placeholder="0" onChange={(e) => change(line.key, { rate: e.target.value })} className={input} />
                  </label>
                  <span className="min-w-20 pb-3 text-right font-semibold tabular-nums">{rupees(sums.amounts[i])}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
        <AddItem items={items} used={[]} onAdd={(item) => add({ itemId: item.id, description: item.name, unit: item.unit, rate: biz === "scaff" ? toInput(item.rate) : "" })} />
        <button type="button" onClick={() => add({})} className={adminButton({ variant: "secondary", className: "mt-2 w-full sm:w-auto" })}>
          <PencilLine className="size-5" /> {t("Add a line by hand")}
        </button>
      </div>

      <details open={extras} className="rounded-xl border border-hair">
        <summary className="flex min-h-12 cursor-pointer items-center px-4 font-medium">{t("Discount, extra charges, tax")}</summary>
        <div className="grid gap-3 px-4 pb-4 sm:grid-cols-2">
          <Money name="discount" label={t("Discount")} value={more.discount} onChange={(e) => setMore({ ...more, discount: e.target.value })} />
          <Field name="taxRate" label={`${t("Tax")} (%)`} inputMode="decimal" placeholder="0" value={more.taxRate} onChange={(e) => setMore({ ...more, taxRate: e.target.value })} />
          <Money name="extra" label={t("Extra charges")} value={more.extra} onChange={(e) => setMore({ ...more, extra: e.target.value })} />
          <Field name="extraLabel" label={t("Extra charges for")} placeholder={t("e.g. Transport")} defaultValue={bill.extraLabel} />
        </div>
      </details>

      <TextArea name="notes" label={t("Notes")} defaultValue={bill.notes} />

      <dl aria-live="polite" className="space-y-1 rounded-xl bg-tint p-4 tabular-nums">
        {(sums.tax > 0 || paise(more.discount) > 0 || paise(more.extra) > 0) && (
          <>
            <Sum name={t("Subtotal")} value={sums.subtotal} />
            {paise(more.discount) > 0 && <Sum name={t("Discount")} value={-paise(more.discount)} />}
            {paise(more.extra) > 0 && <Sum name={t("Extra charges")} value={paise(more.extra)} />}
            {sums.tax > 0 && <Sum name={t("Tax")} value={sums.tax} />}
          </>
        )}
        <div className="flex justify-between text-xl font-bold">
          <dt>{t("Total")}</dt>
          <dd>{rupees(sums.total)}</dd>
        </div>
        {paise(paidNow) > 0 && <Sum name={t("Balance")} value={Math.max(0, sums.total - paise(paidNow))} />}
      </dl>

      {!bill.id && canTakeMoney && (
        <div className="space-y-3">
          <Money name="paidNow" label={t("Paid now")} hint={t("Leave empty if nothing was paid yet.")} value={paidNow} onChange={(e) => setPaidNow(e.target.value)} />
          {paise(paidNow) > 0 && <PayMethod />}
        </div>
      )}
      {asks ? <AskFirst asks /> : bill.id ? <Reason /> : null}
      <Submit>{asks ? t("Send for approval") : t("Save bill")}</Submit>
    </ActionForm>
  );
}

const Sum = ({ name, value }: { name: string; value: number }) => (
  <div className="flex justify-between text-fg-2">
    <dt>{name}</dt>
    <dd>{rupees(value)}</dd>
  </div>
);

/* ------------------------------------------------------------------ */

/** Quick stock update: what happened, how many. */
export function AdjustForm({ itemId, unit, asks }: { itemId: number; unit: string; asks: boolean }) {
  const t = useT();
  const { biz } = useAdmin();
  const kinds = [
    { value: "purchase", label: t("Bought or added") },
    { value: "damaged", label: biz === "scaff" ? t("Damaged") : t("Damaged, goes for repair") },
    ...(biz === "scaff" ? [{ value: "to-repair", label: t("Damaged pieces sent for repair") }] : []),
    { value: "repaired", label: t("Repaired, back in use") },
    { value: "scrapped", label: t("Can't be repaired, thrown away") },
    { value: "lost", label: t("Lost") },
    { value: "found", label: t("Found again") },
    { value: "correction", label: t("Counted everything (set the total)") },
  ];
  const [kind, setKind] = useState("purchase");
  return (
    <ActionForm op="item.adjust" values={{ id: itemId }}>
      <Choose name="kind" label={t("What happened?")} options={kinds} value={kind} onChange={(e) => setKind(e.target.value)} />
      <Count name="qty" label={`${kind === "correction" ? t("New total") : t("How many?")} (${unit})`} />
      <Field name="note" label={t("Notes")} />
      <AskFirst asks={asks} />
      <Submit>{asks ? t("Send for approval") : t("Update stock")}</Submit>
    </ActionForm>
  );
}
