import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The SRN Decorations badge, redrawn from the original. The thin light edge keeps its dark ring
 * visible on the dark theme and on photographs.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/srn-logo.svg"
      alt=""
      width={96}
      height={96}
      unoptimized
      loading="eager"
      className={cn("shrink-0 rounded-full ring-1 ring-white/45", className)}
    />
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
      <LogoMark className="size-11" />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.125rem] min-[430px]:text-[1.25rem] leading-none font-semibold whitespace-nowrap transition-colors duration-300 sm:text-[1.55rem]",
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
