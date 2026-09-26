import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal, WordReveal } from "@/components/ui/motion";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.35em] text-gold-300",
        className,
      )}
    >
      <span aria-hidden className="h-px w-8 bg-linear-to-r from-transparent to-gold-400" />
      {children}
      <span aria-hidden className="h-px w-8 bg-linear-to-l from-transparent to-gold-400" />
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  align = "center",
  className,
}: {
  eyebrow: string;
  title: string;
  /** Rendered after the title in gold italics. */
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
      </Reveal>
      <h2 className="font-display text-4xl leading-[1.05] font-medium text-balance text-ivory sm:text-5xl lg:text-6xl">
        <WordReveal text={title} />
        {highlight && (
          <>
            {" "}
            <WordReveal
              text={highlight}
              delay={title.split(" ").length * 0.06}
              wordClassName="italic text-gradient-gold"
            />
          </>
        )}
      </h2>
      {description && (
        <Reveal delay={0.15}>
          <p
            className={cn(
              "max-w-2xl text-base leading-relaxed text-pretty text-sand/80 sm:text-lg",
              align === "center" && "mx-auto",
            )}
          >
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}
