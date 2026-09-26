import { cn } from "@/lib/utils";

/** SRN emblem — a nilavilakku flame inside a kasavu-style double ring. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("text-gold-300", className)}>
      <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="0.75" strokeDasharray="1 2.4" opacity="0.7" />
      <path d="M24 7.5c2.6 3 3.1 5.6 1.5 7.6a2 2 0 0 1-3 0c-1.6-2-1.1-4.6 1.5-7.6Z" fill="currentColor" />
      <path d="M18.5 17.5h11" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <text
        x="24"
        y="32.5"
        textAnchor="middle"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display)", fontSize: 12.5, fontWeight: 600, letterSpacing: 0.6 }}
      >
        SRN
      </text>
      <path d="M17 36.5h14" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark className="size-10 shrink-0" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.35rem] font-semibold tracking-wide text-ivory">
            SRN <span className="text-gradient-gold">Decorations</span>
          </span>
          <span className="mt-1 text-[0.6rem] font-medium uppercase tracking-[0.32em] text-stone">
            Event Management · Palakkad
          </span>
        </span>
      )}
    </span>
  );
}
