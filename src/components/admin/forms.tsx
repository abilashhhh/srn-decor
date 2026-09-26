"use client";

import { useActionState, useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { AlertTriangle, Camera, Loader2, Minus, Package, Plus, Trash2 } from "lucide-react";
import {
  adjustItem,
  availabilityFor,
  checkIn,
  importInventory,
  login,
  saveBooking,
  saveEnquiry,
  saveItem,
  type FormState,
} from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { adminButton, input, label } from "@/components/admin/ui";

const empty: FormState = {};

function Submit({ children, variant = "primary", className }: { children: ReactNode; variant?: "primary" | "secondary"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={adminButton({ variant, className })}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

function Message({ state }: { state: FormState }) {
  if (!state.message && !state.problems?.length) return null;
  const error = !state.ok;
  return (
    <div
      role={error ? "alert" : "status"}
      className={cn(
        "rounded-md border px-4 py-3 text-sm",
        error ? "border-[#a3322f]/25 bg-[#f6e1df] text-[#7e2623]" : "border-[#2f6b45]/25 bg-[#e3efe6] text-[#24553a]",
      )}
    >
      {state.message && <p className="font-medium">{state.message}</p>}
      {state.problems && state.problems.length > 0 && (
        <ul className={cn("list-disc space-y-1 pl-5", state.message && "mt-2")}>
          {state.problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Field({
  name,
  title,
  error,
  hint,
  className,
  children,
}: {
  name: string;
  title: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className={label}>
        {title}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-[#a3322f]">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function LoginForm({ next, devPassword }: { next?: string; devPassword?: string }) {
  const [state, action] = useActionState(login, empty);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field name="password" title="Password" hint={devPassword ? `Development password: ${devPassword}` : undefined}>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus className={input} />
      </Field>
      <Message state={state} />
      <Submit className="w-full">Sign in</Submit>
    </form>
  );
}

/* ------------------------------------------------------------------ */

/**
 * Shrinks a phone photo (often 5–12 MB) to a sharp JPEG of at most
 * 1600 px, so it uploads quickly on mobile data. Falls back to the
 * original file if the browser can't read it.
 */
async function shrinkPhoto(file: File, max = 1600, quality = 0.82): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff"; // transparent PNGs get a white background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!blob) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "photo"}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

function PhotoField({
  currentUrl,
  preview,
  removed,
  busy,
  error,
  onPick,
  onRemove,
}: {
  currentUrl?: string | null;
  preview: string | null;
  removed: boolean;
  busy: boolean;
  error?: string;
  onPick: (file: File) => void;
  onRemove: () => void;
}) {
  const shown = preview ?? (removed ? null : currentUrl);
  return (
    <div className="sm:col-span-2">
      <p className={label}>Photo</p>
      <div className="flex items-center gap-4">
        <span className="relative flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-cream">
          {shown ? (
            // Local previews and private photos can't go through the image optimiser.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt="Item photo" className="h-full w-full object-cover" />
          ) : (
            <Package className="size-10 text-line-strong" strokeWidth={1.25} aria-hidden />
          )}
          {busy && (
            <span className="absolute inset-0 flex items-center justify-center bg-ivory/70">
              <Loader2 className="size-5 animate-spin" />
            </span>
          )}
        </span>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <label className={adminButton({ variant: "secondary", size: "sm", className: "cursor-pointer" })}>
              <Camera className="size-4" /> {shown ? "Change photo" : "Add photo"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onPick(file);
                  e.target.value = "";
                }}
              />
            </label>
            {shown && (
              <button type="button" onClick={onRemove} className={adminButton({ variant: "ghost", size: "sm" })}>
                <Trash2 className="size-4" /> Remove
              </button>
            )}
          </div>
          <p className="text-xs text-muted">Take one with your phone or choose from the gallery — it&rsquo;s resized automatically.</p>
          {error && <p className="text-xs text-[#a3322f]">{error}</p>}
        </div>
      </div>
    </div>
  );
}

type ItemDefaults = {
  id?: number;
  name?: string;
  category?: string;
  unit?: string;
  minQty?: number;
  location?: string;
  notes?: string;
};

export function ItemForm({
  item,
  categories,
  imageUrl,
}: {
  item?: ItemDefaults;
  categories: string[];
  /** The item's current photo, if it has one. */
  imageUrl?: string | null;
}) {
  const [state, action] = useActionState(saveItem, empty);
  const e = state.errors ?? {};
  const editing = Boolean(item?.id);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [shrinking, setShrinking] = useState(false);

  // Free the preview's memory when it's replaced or the form goes away.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function pick(file: File) {
    setShrinking(true);
    const small = await shrinkPhoto(file);
    setPhoto(small);
    setPreview(URL.createObjectURL(small));
    setRemoved(false);
    setShrinking(false);
  }

  function remove() {
    setPhoto(null);
    setPreview(null);
    setRemoved(true);
  }

  // The file input itself isn't submitted; the resized photo is added here.
  function submit(formData: FormData) {
    formData.delete("image");
    if (photo) formData.set("image", photo);
    else if (removed) formData.set("removeImage", "1");
    action(formData);
  }

  return (
    <form action={submit} className="grid gap-5 sm:grid-cols-2">
      {editing && <input type="hidden" name="id" value={item?.id} />}
      <PhotoField
        currentUrl={imageUrl}
        preview={preview}
        removed={removed}
        busy={shrinking}
        error={e.image}
        onPick={pick}
        onRemove={remove}
      />
      <Field name="name" title="Item name" error={e.name} className="sm:col-span-2">
        <input id="name" name="name" defaultValue={item?.name} required placeholder="e.g. Brass nilavilakku (5 ft)" className={input} aria-invalid={!!e.name} />
      </Field>
      <Field name="category" title="Category" error={e.category} hint="Type a new one or pick an existing category.">
        <input id="category" name="category" list="categories" defaultValue={item?.category} placeholder="e.g. Lighting" className={input} />
        <datalist id="categories">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>
      <Field name="unit" title="Unit" error={e.unit}>
        <input id="unit" name="unit" defaultValue={item?.unit ?? "pcs"} placeholder="pcs, sets, metres…" className={input} />
      </Field>
      {!editing && (
        <Field name="total" title="Quantity you own" error={e.total}>
          <input id="total" name="total" type="number" inputMode="numeric" min={0} defaultValue={0} className={input} aria-invalid={!!e.total} />
        </Field>
      )}
      <Field name="minQty" title="Keep at least" error={e.minQty} hint="You'll get a low-stock alert at this level. 0 = no alert.">
        <input id="minQty" name="minQty" type="number" inputMode="numeric" min={0} defaultValue={item?.minQty ?? 0} className={input} />
      </Field>
      <Field name="location" title="Stored at" error={e.location} className={editing ? "" : "sm:col-span-2"}>
        <input id="location" name="location" defaultValue={item?.location} placeholder="e.g. Godown A, rack 3" className={input} />
      </Field>
      <Field name="notes" title="Notes" error={e.notes} className="sm:col-span-2">
        <textarea id="notes" name="notes" rows={3} defaultValue={item?.notes} placeholder="Colour, size, supplier…" className={input} />
      </Field>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Submit>{editing ? "Save changes" : "Add item"}</Submit>
        {state.ok && <span className="text-sm text-[#2f6b45]">{state.message}</span>}
        {!state.ok && state.message && <span className="text-sm text-[#a3322f]">{state.message}</span>}
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */

const adjustments = [
  { value: "purchase", title: "Bought / added", help: "Adds to the quantity you own." },
  { value: "damaged", title: "Damaged → send for repair", help: "Moves usable pieces to repair; they can't be booked." },
  { value: "repaired", title: "Repaired → back in use", help: "Moves pieces from repair back to usable stock." },
  { value: "lost", title: "Lost / written off", help: "Removes usable pieces for good." },
  { value: "correction", title: "Stock count (set total)", help: "Sets the total you own after a physical count." },
];

export function AdjustForm({ itemId, unit }: { itemId: number; unit: string }) {
  const [state, action] = useActionState(adjustItem, empty);
  const [kind, setKind] = useState("purchase");
  const help = adjustments.find((a) => a.value === kind)?.help;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={itemId} />
      <Field name="kind" title="What happened?" hint={help}>
        <select id="kind" name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={input}>
          {adjustments.map((a) => (
            <option key={a.value} value={a.value}>
              {a.title}
            </option>
          ))}
        </select>
      </Field>
      <Field name="qty" title={kind === "correction" ? `New total (${unit})` : `How many (${unit})`} error={state.errors?.qty}>
        <input id="qty" name="qty" type="number" inputMode="numeric" min={0} required className={input} />
      </Field>
      <Field name="note" title="Note (optional)">
        <input id="note" name="note" placeholder="e.g. Bill #2231, broken at Ottapalam wedding" className={input} />
      </Field>
      <Message state={state} />
      <Submit className="w-full">Update stock</Submit>
    </form>
  );
}

/* ------------------------------------------------------------------ */

export function ImportForm() {
  const [state, action] = useActionState(importInventory, empty);
  return (
    <form action={action} className="space-y-5">
      <Field name="file" title="CSV file" hint="Excel: File → Save As → CSV UTF-8.">
        <input
          id="file"
          name="file"
          type="file"
          accept=".csv,.tsv,.txt,text/csv"
          className={cn(input, "file:mr-3 file:rounded file:border-0 file:bg-cream file:px-3 file:py-1.5 file:text-sm file:font-medium")}
        />
      </Field>
      <p className="text-center text-xs font-semibold tracking-widest text-muted uppercase">or</p>
      <Field name="text" title="Paste your list" hint="Copy the rows (with the header row) straight from Excel or Google Sheets and paste here.">
        <textarea
          id="text"
          name="text"
          rows={9}
          placeholder={"name\tcategory\tquantity\tunit\tlocation\nWhite chiavari chair\tFurniture\t200\tpcs\tGodown A"}
          className={cn(input, "font-mono text-[0.8rem]")}
        />
      </Field>
      <Message state={state} />
      <Submit>Import items</Submit>
    </form>
  );
}

/* ------------------------------------------------------------------ */

type PickItem = { id: number; name: string; category: string; unit: string };
type Line = { key: number; itemId: number | 0; qty: number };

export type BookingDefaults = {
  id?: number;
  title?: string;
  clientName?: string;
  clientPhone?: string;
  venue?: string;
  start?: string;
  end?: string;
  notes?: string;
  enquiryId?: number | null;
  lines?: { itemId: number; qty: number }[];
};

export function BookingForm({ items, booking }: { items: PickItem[]; booking?: BookingDefaults }) {
  const [state, action] = useActionState(saveBooking, empty);
  const e = state.errors ?? {};
  const [start, setStart] = useState(booking?.start ?? "");
  const [end, setEnd] = useState(booking?.end ?? "");
  const [lines, setLines] = useState<Line[]>(
    booking?.lines?.length ? booking.lines.map((l, i) => ({ key: i, ...l })) : [{ key: 0, itemId: 0, qty: 1 }],
  );
  const [free, setFree] = useState<Record<number, number> | null>(null);
  const [checking, startChecking] = useTransition();

  // Look up free stock whenever the dates change.
  useEffect(() => {
    if (!start || !end || end < start) return;
    let cancelled = false;
    startChecking(async () => {
      const result = await availabilityFor(start, end, booking?.id ?? 0);
      if (!cancelled) setFree(result);
    });
    return () => {
      cancelled = true;
    };
  }, [start, end, booking?.id]);

  const byCategory = useMemo(() => {
    const groups = new Map<string, PickItem[]>();
    for (const item of items) groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
    return [...groups];
  }, [items]);

  const chosen = lines.filter((l) => l.itemId);
  const payload = JSON.stringify(chosen.map(({ itemId, qty }) => ({ itemId, qty })));
  const datesReady = Boolean(start && end && end >= start);
  const freeNow = datesReady ? free : null;

  function update(key: number, patch: Partial<Line>) {
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  }

  return (
    <form action={action} className="space-y-8">
      {booking?.id && <input type="hidden" name="id" value={booking.id} />}
      {booking?.enquiryId && <input type="hidden" name="enquiryId" value={booking.enquiryId} />}
      <input type="hidden" name="items" value={payload} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="title" title="Event" error={e.title} className="sm:col-span-2">
          <input id="title" name="title" defaultValue={booking?.title} required placeholder="e.g. Anjali & Vishnu — wedding" className={input} />
        </Field>
        <Field name="start" title="From" error={e.start}>
          <input id="start" name="start" type="date" value={start} onChange={(ev) => setStart(ev.target.value)} required className={input} />
        </Field>
        <Field name="end" title="Until" error={e.end} hint="The day the stock comes back.">
          <input id="end" name="end" type="date" value={end} min={start} onChange={(ev) => setEnd(ev.target.value)} required className={input} />
        </Field>
        <Field name="clientName" title="Client name" error={e.clientName}>
          <input id="clientName" name="clientName" defaultValue={booking?.clientName} className={input} />
        </Field>
        <Field name="clientPhone" title="Client phone" error={e.clientPhone}>
          <input id="clientPhone" name="clientPhone" type="tel" defaultValue={booking?.clientPhone} className={input} />
        </Field>
        <Field name="venue" title="Venue" error={e.venue} className="sm:col-span-2">
          <input id="venue" name="venue" defaultValue={booking?.venue} placeholder="e.g. Kalyan Auditorium, Ottapalam" className={input} />
        </Field>
      </div>

      <div>
        <div className="mb-3 flex items-end justify-between gap-3">
          <p className={cn(label, "mb-0")}>Items</p>
          <p className="text-xs text-muted">
            {checking ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="size-3 animate-spin" /> Checking stock…
              </span>
            ) : datesReady ? (
              "Free stock is for the dates above."
            ) : (
              "Pick dates to see free stock."
            )}
          </p>
        </div>
        <ul className="space-y-2">
          {lines.map((line) => {
            const item = items.find((i) => i.id === line.itemId);
            const available = line.itemId && freeNow ? (freeNow[line.itemId] ?? 0) : null;
            const short = available !== null && line.qty > available;
            return (
              <li key={line.key} className="grid grid-cols-[1fr_auto_auto] items-start gap-2 rounded-md border border-line bg-ivory/60 p-2 sm:p-3">
                <div className="min-w-0">
                  <select
                    aria-label="Item"
                    value={line.itemId}
                    onChange={(ev) => update(line.key, { itemId: Number(ev.target.value) })}
                    className={input}
                  >
                    <option value={0}>Choose an item…</option>
                    {byCategory.map(([category, group]) => (
                      <optgroup key={category} label={category}>
                        {group.map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.name}
                            {freeNow ? ` — ${freeNow[i.id] ?? 0} free` : ""}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {available !== null && (
                    <p className={cn("mt-1 flex items-center gap-1 text-xs", short ? "text-[#a3322f]" : "text-muted")}>
                      {short && <AlertTriangle className="size-3" />}
                      {available} {item?.unit} free on these dates
                    </p>
                  )}
                </div>
                <div className="flex items-center rounded-md border border-line-strong/70 bg-paper">
                  <button type="button" aria-label="Fewer" onClick={() => update(line.key, { qty: Math.max(1, line.qty - 1) })} className="flex size-10 items-center justify-center text-muted hover:text-ink">
                    <Minus className="size-3.5" />
                  </button>
                  <input
                    aria-label="Quantity"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={line.qty}
                    onChange={(ev) => update(line.key, { qty: Math.max(1, Number(ev.target.value) || 1) })}
                    className="w-14 bg-transparent text-center text-sm font-semibold tabular-nums outline-none"
                  />
                  <button type="button" aria-label="More" onClick={() => update(line.key, { qty: line.qty + 1 })} className="flex size-10 items-center justify-center text-muted hover:text-ink">
                    <Plus className="size-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  aria-label="Remove item"
                  onClick={() => setLines((ls) => (ls.length > 1 ? ls.filter((l) => l.key !== line.key) : [{ key: Date.now(), itemId: 0, qty: 1 }]))}
                  className="flex size-10 items-center justify-center rounded-md text-muted hover:bg-cream hover:text-[#a3322f]"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
        {e.items && <p className="mt-2 text-xs text-[#a3322f]">{e.items}</p>}
        <button
          type="button"
          onClick={() => setLines((ls) => [...ls, { key: Date.now(), itemId: 0, qty: 1 }])}
          className={adminButton({ variant: "secondary", size: "sm", className: "mt-3" })}
        >
          <Plus className="size-4" /> Add another item
        </button>
      </div>

      <Field name="notes" title="Notes" error={e.notes}>
        <textarea id="notes" name="notes" rows={3} defaultValue={booking?.notes} placeholder="Colour theme, setup time, who's in charge…" className={input} />
      </Field>

      <Message state={state} />
      <Submit>{booking?.id ? "Save booking" : "Reserve stock"}</Submit>
    </form>
  );
}

/* ------------------------------------------------------------------ */

export function ReturnForm({ bookingId, lines }: { bookingId: number; lines: { itemId: number; name: string; unit: string; qty: number }[] }) {
  const [state, action] = useActionState(checkIn, empty);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={bookingId} />
      <p className="text-sm text-muted">
        Count what came back. Damaged pieces go to repair; anything not returned is recorded as missing and taken out of stock.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[26rem] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs tracking-wide text-muted uppercase">
              <th className="py-2 pr-3 font-semibold">Item</th>
              <th className="py-2 pr-3 text-right font-semibold">Sent</th>
              <th className="py-2 pr-3 font-semibold">Returned</th>
              <th className="py-2 font-semibold">Damaged</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.itemId} className="border-b border-line last:border-0">
                <td className="py-2.5 pr-3 font-medium text-ink">{l.name}</td>
                <td className="py-2.5 pr-3 text-right tabular-nums">
                  {l.qty} <span className="text-muted">{l.unit}</span>
                </td>
                <td className="py-2.5 pr-3">
                  <input name={`returned-${l.itemId}`} type="number" inputMode="numeric" min={0} max={l.qty} defaultValue={l.qty} aria-label={`${l.name} returned`} className={cn(input, "w-24")} />
                </td>
                <td className="py-2.5">
                  <input name={`damaged-${l.itemId}`} type="number" inputMode="numeric" min={0} max={l.qty} defaultValue={0} aria-label={`${l.name} damaged`} className={cn(input, "w-24")} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Message state={state} />
      <Submit>Mark as returned</Submit>
    </form>
  );
}

/* ------------------------------------------------------------------ */

export function EnquiryForm({ id, status, notes }: { id: number; status: string; notes: string }) {
  const [state, action] = useActionState(saveEnquiry, empty);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
      <input type="hidden" name="id" value={id} />
      <Field name={`status-${id}`} title="Status">
        <select id={`status-${id}`} name="status" defaultValue={status} className={input}>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="booked">Booked</option>
          <option value="closed">Closed</option>
        </select>
      </Field>
      <Field name={`notes-${id}`} title="Notes">
        <input id={`notes-${id}`} name="notes" defaultValue={notes} placeholder="Called on Monday, sending quote…" className={input} />
      </Field>
      <div className="flex items-center gap-3">
        <Submit variant="secondary">Save</Submit>
        {state.message && <span className={cn("text-xs", state.ok ? "text-[#2f6b45]" : "text-[#a3322f]")}>{state.message}</span>}
      </div>
    </form>
  );
}
