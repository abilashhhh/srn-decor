import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "band" | "outline-band";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn inline-flex items-center justify-center gap-2.5 rounded-full text-center leading-snug font-medium transition-[background-color,border-color,color,transform] duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  /** The main call to action. */
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  outline: "border border-edge text-fg hover:border-fg hover:bg-tint",
  /** The same pair, for green sections. */
  band: "bg-band-accent text-[#38101f] hover:bg-on-band",
  "outline-band": "border border-on-band-2/60 text-on-band hover:border-on-band hover:bg-band-2",
};

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-5 py-2 text-base ml:text-[0.95rem]",
  md: "min-h-12 px-6 py-2.5 text-[1.0625rem] ml:text-base",
  lg: "min-h-14 px-7 py-3 text-[1.0625rem] ml:text-base",
};

/** Class names for button-styled links and buttons. */
export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}
