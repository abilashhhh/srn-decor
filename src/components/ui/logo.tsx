import { cn } from "@/lib/utils";

/** SRN emblem: a nilavilakku flame inside a kasavu-style double ring. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={className}>
      <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="24" cy="24" r="19.5" stroke="currentColor" strokeWidth="0.6" />
      <path d="M24 7.5c2.6 3 3.1 5.6 1.5 7.6a2 2 0 0 1-3 0c-1.6-2-1.1-4.6 1.5-7.6Z" fill="currentColor" />
      <path d="M18.5 17.5h11" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      <text
        x="24"
        y="32.5"
        textAnchor="middle"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display)", fontSize: 13, fontWeight: 600, letterSpacing: 0.6 }}
      >
        SRN
      </text>
      <path d="M17 36.5h14" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" />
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
      <LogoMark
        className={cn("size-10 shrink-0 transition-colors duration-300", tone === "light" ? "text-band-accent" : "text-gold-ink")}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.25rem] leading-none font-semibold whitespace-nowrap transition-colors duration-300 sm:text-[1.55rem]",
            tone === "light" ? "text-on-band" : "text-fg",
          )}
        >
          SRN Decorations
        </span>
        {tagline && (
          <span
            className={cn(
              "mt-1.5 hidden text-xs leading-none whitespace-nowrap transition-colors duration-300 sm:block",
              tone === "light" ? "text-on-band/80" : "text-fg-2",
            )}
          >
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
