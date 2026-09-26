import { cn } from "@/lib/utils";

type Variant = "primary" | "light" | "outline" | "outline-light" | "whatsapp";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2.5 text-center leading-snug font-semibold uppercase tracking-[0.16em] transition-[background-color,border-color,color,transform] duration-300 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 ml:font-medium ml:normal-case ml:tracking-normal";

const variants: Record<Variant, string> = {
  /** Ink on ivory — the main call to action. */
  primary: "bg-ink text-ivory hover:bg-ink-3",
  /** Ivory on dark photos and sections. */
  light: "bg-ivory text-ink hover:bg-paper",
  outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-ivory",
  "outline-light": "border border-ivory/40 text-ivory hover:border-ivory hover:bg-ivory hover:text-ink",
  whatsapp: "bg-whatsapp text-white hover:bg-[#17663e]",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-5 py-2 text-[0.68rem] ml:text-[0.85rem]",
  md: "min-h-12 px-7 py-2.5 text-[0.7rem] ml:text-[0.92rem]",
  lg: "min-h-14 px-6 py-3 text-[0.72rem] sm:px-8 ml:text-[0.95rem]",
};

/** Class names for button-styled links and buttons. */
export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}
