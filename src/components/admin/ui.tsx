import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import type { K, T } from "@/lib/admin/i18n";
import { cn } from "@/lib/utils";

/* Visual building blocks for the admin portal. Sizes are in rem so they follow the text-size setting. */

export const input =
  "block w-full min-h-12 rounded-xl border border-edge/70 bg-surface px-3.5 py-2.5 text-fg outline-none transition-colors placeholder:text-fg-2/70 focus:border-brand focus:ring-2 focus:ring-brand/20 aria-[invalid=true]:border-danger";

export const label = "mb-1.5 block text-[0.9375rem] font-medium text-fg";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "whatsapp";

export function adminButton({ variant = "primary", size = "md", className }: { variant?: Variant; size?: "sm" | "md"; className?: string } = {}) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl text-center font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50",
    size === "sm" ? "min-h-10 px-3.5 py-1.5 text-[0.9375rem]" : "min-h-12 px-5 py-2",
    {
      primary: "bg-brand text-on-brand hover:bg-brand-hover",
      secondary: "border border-edge/60 bg-surface text-fg hover:border-brand",
      ghost: "text-fg-2 hover:bg-tint hover:text-fg",
      danger: "border border-danger/40 bg-surface text-danger hover:bg-danger-soft",
      whatsapp: "bg-whatsapp text-white hover:brightness-90 dark:text-[#111714]",
    }[variant],
    className,
  );
}

export function PageTitle({ title, description, actions, back }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="no-print -ml-1 mb-1 inline-flex min-h-10 items-center gap-1 pr-3 text-[0.9375rem] text-fg-2 hover:text-fg">
            <ChevronLeft className="size-5" /> {back.label}
          </Link>
        )}
        <h1 className="text-[1.625rem] leading-tight font-bold text-fg">{title}</h1>
        {description && <div className="mt-1 text-[0.9375rem] text-fg-2">{description}</div>}
      </div>
      {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, actions, children, className, flush = false, id }: {
  title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; id?: string;
  /** No inner padding (for lists). */
  flush?: boolean;
}) {
  return (
    <section id={id} className={cn("overflow-hidden rounded-2xl border border-hair bg-surface", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-hair px-4 py-3">
          {title && <h2 className="font-semibold text-fg">{title}</h2>}
          {actions}
        </header>
      )}
      <div className={flush ? "" : "p-4"}>{children}</div>
    </section>
  );
}

const tones = { default: "text-fg", good: "text-ok", warn: "text-gold-ink", bad: "text-danger" };

/** One number on a dashboard. Tapping it opens the list behind it. */
export function Stat({ label: text, value, hint, tone = "default", href }: { label: string; value: ReactNode; hint?: ReactNode; tone?: keyof typeof tones; href?: string }) {
  const body = (
    <>
      <p className="text-[0.875rem] leading-snug text-fg-2">{text}</p>
      <p className={cn("mt-1 text-[1.625rem] leading-tight font-bold tabular-nums", tones[tone])}>{value}</p>
      {hint && <p className="mt-0.5 text-[0.8125rem] text-fg-2">{hint}</p>}
    </>
  );
  const box = "block min-w-0 rounded-2xl border border-hair bg-surface px-4 py-3";
  return href ? <Link href={href} className={cn(box, "transition-colors hover:border-brand active:bg-tint")}>{body}</Link> : <div className={box}>{body}</div>;
}

export const Stats = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">{children}</div>;

const badgeTones = {
  neutral: "bg-tint text-fg-2",
  gold: "bg-warn-soft text-gold-ink",
  green: "bg-ok-soft text-ok",
  red: "bg-danger-soft text-danger",
  blue: "bg-info-soft text-info",
  solid: "bg-danger text-white dark:text-[#2a1110]",
};
export type Tone = keyof typeof badgeTones;

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-lg px-2 py-0.5 text-[0.8125rem] font-semibold whitespace-nowrap", badgeTones[tone])}>{children}</span>;
}

const statuses: Record<string, [Tone, K]> = {
  reserved: ["blue", "Reserved"], out: ["gold", "Out at event"], returned: ["green", "Returned"], cancelled: ["neutral", "Cancelled"],
  "order.pending": ["blue", "Pending"], "order.out": ["gold", "With customer"], "order.returned": ["green", "Returned"], "order.cancelled": ["neutral", "Cancelled"],
  "enquiry.new": ["red", "New"], "enquiry.contacted": ["blue", "Contacted"], "enquiry.booked": ["green", "Booked"], "enquiry.closed": ["neutral", "Closed"],
  "bill.paid": ["green", "Paid"], "bill.partial": ["gold", "Part paid"], "bill.unpaid": ["red", "Not paid"], "bill.cancelled": ["neutral", "Cancelled"], "bill.deleted": ["solid", "DELETED"],
  "day.present": ["green", "Present"], "day.half": ["gold", "Half day"], "day.absent": ["red", "Absent"],
  "request.pending": ["gold", "Waiting for approval"], "request.approved": ["green", "Approved"], "request.rejected": ["red", "Rejected"],
};

export function Status({ of, t }: { of: string; t: T }) {
  const [tone, text] = statuses[of] ?? ["neutral", "Closed"];
  return <Badge tone={tone}>{t(text)}</Badge>;
}

/** Filter chips along the top of a list. */
export function Chips({ label: name, items }: { label: string; items: { href: string; label: ReactNode; active: boolean }[] }) {
  return (
    <nav aria-label={name} className="no-scrollbar no-print -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:flex-wrap sm:px-0">
      {items.map((i, n) => (
        <Link
          // Two choices can lead to the same address, like "today" and "this month" on the 1st.
          key={n}
          href={i.href}
          scroll={false}
          aria-current={i.active ? "page" : undefined}
          className={cn(
            "flex min-h-10 shrink-0 items-center rounded-xl border px-3.5 text-[0.9375rem] font-medium transition-colors",
            i.active ? "border-brand bg-brand text-on-brand" : "border-hair bg-surface text-fg hover:border-brand",
          )}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

/** A tappable row: what it is on the left, the figure that matters on the right. */
export function RowLink({ href, title, sub, lead, right, badges }: { href: string; title: ReactNode; sub?: ReactNode; lead?: ReactNode; right?: ReactNode; badges?: ReactNode }) {
  return (
    <Link href={href} className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-page active:bg-tint">
      {lead}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold break-words text-fg">{title}</span>
        {sub && <span className="block text-[0.875rem] break-words text-fg-2">{sub}</span>}
        {badges && <span className="mt-1.5 flex flex-wrap gap-1.5">{badges}</span>}
      </span>
      {right && <span className="max-w-[45%] shrink-0 text-right">{right}</span>}
      <ChevronRight className="size-5 shrink-0 text-edge" aria-hidden />
    </Link>
  );
}

export const List = ({ children }: { children: ReactNode }) => <div className="divide-y divide-hair overflow-hidden rounded-2xl border border-hair bg-surface">{children}</div>;

/** Label and value pairs. */
export function Facts({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="divide-y divide-hair">
      {items
        .filter(([, value]) => value !== "" && value != null)
        .map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
            <dt className="shrink-0 text-[0.9375rem] text-fg-2">{name}</dt>
            <dd className="min-w-0 text-right font-medium break-words whitespace-pre-line text-fg">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

export function EmptyState({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-edge/60 px-5 py-10 text-center">
      <p className="text-lg font-semibold text-fg">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-[0.9375rem] text-fg-2">{children}</div>}
      {actions && <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
}

export const Nothing = ({ children }: { children: ReactNode }) => <p className="px-4 py-5 text-[0.9375rem] text-fg-2">{children}</p>;

export function Notice({ tone = "info", children }: { tone?: "info" | "success" | "warn" | "error"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("mb-4 rounded-xl px-4 py-3 text-[0.9375rem]", { info: "bg-tint text-fg", success: "bg-ok-soft text-ok", warn: "bg-warn-soft text-gold-ink", error: "bg-danger-soft text-danger" }[tone])}
    >
      {children}
    </div>
  );
}

/** A button that opens a form underneath it. Forms close it again when they succeed. */
export function Reveal({ label: text, icon: Icon, variant = "secondary", children, open, className }: {
  label: string; icon?: LucideIcon; variant?: Variant; children: ReactNode; open?: boolean; className?: string;
}) {
  return (
    <details open={open} className={cn("group no-print min-w-0 open:w-full", className)}>
      <summary className={adminButton({ variant, className: "w-full group-open:mb-3" })}>
        {Icon && <Icon className="size-5 shrink-0" />} {text}
      </summary>
      <div className="rounded-2xl border border-hair bg-surface p-4">{children}</div>
    </details>
  );
}

/** Big friendly shortcut. */
export function Tile({ href, icon: Icon, label: text, count }: { href: string; icon: LucideIcon; label: string; count?: number }) {
  return (
    <Link href={href} className="relative flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-hair bg-surface px-2 py-3 text-center text-[0.875rem] leading-tight font-medium text-fg transition-colors hover:border-brand active:bg-tint">
      <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
        <Icon className="size-5.5" strokeWidth={1.9} />
      </span>
      <span className="break-words hyphens-auto">{text}</span>
      {Boolean(count) && <span className="absolute top-2 right-2 min-w-6 rounded-full bg-danger px-1.5 text-[0.8125rem] leading-6 font-bold text-white dark:text-[#2a1110]">{count}</span>}
    </Link>
  );
}
