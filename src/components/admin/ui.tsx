import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Visual building blocks for the admin portal (same palette as the website, tuned for work). */

export const input =
  "w-full rounded-md border border-line-strong/70 bg-paper px-3 py-2.5 text-[0.95rem] text-ink outline-none transition-colors placeholder:text-muted/60 hover:border-ink/40 focus:border-ink focus:ring-2 focus:ring-gold/20 aria-[invalid=true]:border-[#a3322f]";

export const label = "mb-1.5 block text-xs font-semibold tracking-wide text-muted uppercase";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "whatsapp";

export function adminButton({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: "sm" | "md"; className?: string } = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50",
    size === "sm" ? "h-9 px-3 text-[0.8rem]" : "h-11 px-4 text-sm",
    {
      primary: "bg-ink text-ivory hover:bg-ink-3",
      secondary: "border border-line-strong/80 bg-paper text-ink hover:border-ink/50",
      ghost: "text-ink/75 hover:bg-cream hover:text-ink",
      danger: "border border-[#a3322f]/30 bg-paper text-[#a3322f] hover:bg-[#a3322f] hover:text-white",
      whatsapp: "bg-whatsapp text-white hover:bg-[#17663e]",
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
        <h1 className="font-display text-[2.1rem] leading-tight text-ink sm:text-[2.5rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>}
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
    <section className={cn("rounded-lg border border-line bg-paper", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          {title && <h2 className="text-sm font-semibold text-ink">{title}</h2>}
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
    <div className="rounded-lg border border-line bg-paper px-5 py-4">
      <p className="text-xs font-medium tracking-wide text-muted uppercase">{text}</p>
      <p
        className={cn(
          "mt-2 font-display text-[2.2rem] leading-none tabular-nums",
          { default: "text-ink", good: "text-[#2f6b45]", warn: "text-gold-deep", bad: "text-[#a3322f]" }[tone],
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </div>
  );
}

const badgeTones = {
  neutral: "bg-cream text-ink/75",
  gold: "bg-gold-pale text-gold-deep",
  green: "bg-[#e3efe6] text-[#2f6b45]",
  red: "bg-[#f6e1df] text-[#a3322f]",
  ink: "bg-ink text-ivory",
  blue: "bg-[#e2e9f2] text-[#34506f]",
};

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof badgeTones; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", badgeTones[tone])}>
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
    <span aria-hidden className="mt-1.5 block h-1 w-full max-w-24 overflow-hidden rounded-full bg-line">
      <span
        className={cn("block h-full rounded-full", pct === 0 ? "bg-[#a3322f]" : pct < 25 ? "bg-gold" : "bg-[#2f6b45]")}
        style={{ width: `${pct}%` }}
      />
    </span>
  );
}

export function EmptyState({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line-strong/80 px-6 py-14 text-center">
      <p className="font-display text-2xl text-ink">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{children}</div>}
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
          info: "border-line bg-cream text-ink/85",
          success: "border-[#2f6b45]/25 bg-[#e3efe6] text-[#24553a]",
          error: "border-[#a3322f]/25 bg-[#f6e1df] text-[#7e2623]",
        }[tone],
      )}
    >
      {children}
    </div>
  );
}
