import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Visual building blocks for the admin portal (same colour roles as the website, in both themes). */

export const input =
  "w-full rounded-md border border-edge bg-surface px-3 py-2.5 text-[0.95rem] text-fg outline-none transition-colors placeholder:text-fg-2 hover:border-brand focus:border-brand focus:ring-2 focus:ring-gold/20 aria-[invalid=true]:border-danger";

export const label = "mb-1.5 block text-[0.8125rem] font-semibold tracking-wide text-fg-2 uppercase";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "whatsapp";

export function adminButton({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: "sm" | "md"; className?: string } = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50",
    size === "sm" ? "h-9 px-3 text-sm" : "h-11 px-4 text-sm",
    {
      primary: "bg-brand text-on-brand hover:bg-brand-hover",
      secondary: "border border-edge bg-surface text-fg hover:border-brand",
      ghost: "text-fg-2 hover:bg-tint hover:text-fg",
      danger: "border border-[#a3322f]/30 bg-surface text-danger hover:bg-danger hover:text-page",
      whatsapp: "bg-whatsapp text-white dark:text-[#111714] hover:brightness-90",
    }[variant],
    className,
  );
}

export function PageTitle({
  title,
  description,
  actions,
  back,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back}
        <h1 className="font-display text-[2.1rem] leading-tight text-fg sm:text-[2.5rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fg-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, actions, children, className, flush = false }: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** No inner padding (for tables). */
  flush?: boolean;
}) {
  return (
    <section className={cn("rounded-2xl border border-hair bg-surface", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-hair px-5 py-3.5">
          {title && <h2 className="text-sm font-semibold text-fg">{title}</h2>}
          {actions}
        </header>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function Stat({ label: text, value, hint, tone = "default" }: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "good" | "warn" | "bad";
}) {
  return (
    <div className="rounded-2xl border border-hair bg-surface px-5 py-4">
      <p className="text-[0.8125rem] font-medium tracking-wide text-fg-2 uppercase">{text}</p>
      <p
        className={cn(
          "mt-2 text-[2rem] font-medium leading-none tabular-nums",
          { default: "text-fg", good: "text-ok", warn: "text-gold-ink", bad: "text-danger" }[tone],
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-2 text-[0.8125rem] text-fg-2">{hint}</p>}
    </div>
  );
}

const badgeTones = {
  neutral: "bg-tint text-fg-2",
  gold: "bg-warn-soft text-gold-ink",
  green: "bg-ok-soft text-ok",
  red: "bg-danger-soft text-danger",
  ink: "bg-brand text-on-brand",
  blue: "bg-info-soft text-info",
};

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof badgeTones; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold whitespace-nowrap", badgeTones[tone])}>
      {children}
    </span>
  );
}

const bookingTone = { reserved: "blue", out: "gold", returned: "green", cancelled: "neutral" } as const;
const bookingLabel = { reserved: "Reserved", out: "Out at event", returned: "Returned", cancelled: "Cancelled" };

export function BookingStatus({ status }: { status: keyof typeof bookingTone }) {
  return <Badge tone={bookingTone[status]}>{bookingLabel[status]}</Badge>;
}

const enquiryTone = { new: "ink", contacted: "blue", booked: "green", closed: "neutral" } as const;
export const enquiryLabel = { new: "New", contacted: "Contacted", booked: "Booked", closed: "Closed" };

export function EnquiryStatus({ status }: { status: keyof typeof enquiryTone }) {
  return <Badge tone={enquiryTone[status]}>{enquiryLabel[status]}</Badge>;
}

/** Stock level: a small bar of available / usable. */
export function StockBar({ available, total }: { available: number; total: number }) {
  const pct = total > 0 ? Math.max(0, Math.min(100, (available / total) * 100)) : 0;
  return (
    <span aria-hidden className="mt-1.5 block h-1 w-full max-w-24 overflow-hidden rounded-full bg-hair">
      <span
        className={cn("block h-full rounded-full", pct === 0 ? "bg-danger" : pct < 25 ? "bg-gold" : "bg-ok")}
        style={{ width: `${pct}%` }}
      />
    </span>
  );
}

export function EmptyState({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-edge px-6 py-14 text-center">
      <p className="font-display text-2xl text-fg">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-fg-2">{children}</div>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "success" | "error"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "mb-6 rounded-md border px-4 py-3 text-sm",
        {
          info: "border-hair bg-tint text-fg",
          success: "border-[#2f6b45]/25 bg-ok-soft text-ok",
          error: "border-[#a3322f]/25 bg-danger-soft text-danger",
        }[tone],
      )}
    >
      {children}
    </div>
  );
}
