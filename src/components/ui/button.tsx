import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "ghost" | "whatsapp";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-semibold tracking-wide transition-[transform,background-color,border-color,color,box-shadow] duration-300 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-gold text-ink shadow-[0_10px_40px_-10px_rgb(220_178_92/0.6)] hover:shadow-[0_14px_50px_-8px_rgb(220_178_92/0.8)] before:absolute before:inset-0 before:-translate-x-full before:bg-[linear-gradient(110deg,transparent_25%,rgb(255_255_255/0.55)_50%,transparent_75%)] before:transition-transform before:duration-700 hover:before:translate-x-full",
  outline:
    "border border-gold-300/35 bg-white/[0.03] text-ivory backdrop-blur-md hover:border-gold-300/70 hover:bg-gold-300/10",
  ghost: "text-sand hover:text-gold-200",
  whatsapp:
    "bg-[#25D366] text-[#062e16] shadow-[0_10px_40px_-12px_rgb(37_211_102/0.7)] hover:bg-[#2ee173]",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-sm",
  lg: "h-14 px-8 text-base",
};

/** Class names for button-styled links and buttons. */
export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}
