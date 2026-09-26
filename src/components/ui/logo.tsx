import { cn } from "@/lib/utils";

/** SRN emblem — a nilavilakku flame inside a kasavu-style double ring. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("text-gold", className)}>
      <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1 2.4" opacity="0.7" />
      <path d="M24 7.5c2.6 3 3.1 5.6 1.5 7.6a2 2 0 0 1-3 0c-1.6-2-1.1-4.6 1.5-7.6Z" fill="currentColor" />
      <path d="M18.5 17.5h11" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      <text
        x="24"
        y="32.5"
        textAnchor="middle"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display)", fontSize: 12.5, fontWeight: 600, letterSpacing: 0.6 }}
      >
        SRN
      </text>
      <path d="M17 36.5h14" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** Emblem and wordmark. `tone="light"` is for dark photos and sections. */
export function Logo({
  className,
  tagline,
  tone = "dark",
}: {
  className?: string;
  /** Small line under the name; hidden on narrow screens. */
  tagline?: string;
  tone?: "dark" | "light";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 sm:gap-3", className)}>
      <LogoMark className={cn("size-10 shrink-0", tone === "light" && "text-gold-soft")} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.2rem] font-medium tracking-wide whitespace-nowrap sm:text-[1.4rem]",
            tone === "light" ? "text-ivory" : "text-ink",
          )}
        >
          SRN Decorations
        </span>
        {tagline && (
          <span
            className={cn(
              "mt-1.5 hidden text-[0.58rem] font-semibold tracking-[0.28em] whitespace-nowrap uppercase sm:block ml:text-[0.7rem] ml:font-medium ml:tracking-normal ml:normal-case",
              tone === "light" ? "text-ivory/65" : "text-muted",
            )}
          >
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
