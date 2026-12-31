import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "band" | "outline-band";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn inline-flex items-center justify-center gap-2.5 rounded-full text-center leading-snug font-semibold transition-[background-color,border-color,color,transform] duration-300 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  /** The main call to action: green in light mode, champagne in dark mode. */
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  outline: "border border-edge text-fg hover:border-fg hover:bg-fg hover:text-page",
  /** The same pair, for photographs and deep green sections. */
  band: "bg-band-accent text-[#1c1a12] hover:bg-on-band",
  "outline-band": "border border-on-band/60 text-on-band hover:border-on-band hover:bg-on-band hover:text-[#173c32]",
};

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-5 py-2 text-[0.9375rem] ml:text-[0.875rem]",
  md: "min-h-11 px-5 py-2 text-[0.9375rem] sm:min-h-12 sm:px-6 sm:py-2.5 ml:text-sm sm:ml:text-[0.9375rem]",
  lg: "min-h-12 px-6 py-2.5 text-[0.9375rem] sm:min-h-14 sm:px-8 sm:py-3 sm:text-base ml:px-5 ml:text-sm sm:ml:px-6 sm:ml:text-[0.9375rem]",
};

/** Class names for button-styled links and buttons. */
export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}
