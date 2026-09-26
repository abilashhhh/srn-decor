import { cn } from "@/lib/utils";
import { Reveal, WordReveal } from "@/components/ui/motion";

export function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  align = "center",
  tone = "light",
  as: Heading = "h2",
  className,
}: {
  eyebrow: string;
  title: string;
  /** Rendered after the title as an italic gold accent. */
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  /** `dark` for headings on ink backgrounds. */
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        centered ? "items-center text-center" : "items-start text-left",
        tone === "dark" && "[--accent:var(--color-gold-soft)] [--eyebrow:var(--color-gold-soft)]",
        className,
      )}
    >
      <Reveal>
        <p className={cn("eyebrow", centered && "is-centered")}>{eyebrow}</p>
      </Reveal>
      <Heading
        className={cn("t-h2 max-w-4xl text-balance", tone === "dark" ? "text-ivory" : "text-ink")}
      >
        <WordReveal text={title} />
        {highlight && (
          <>
            {" "}
            <WordReveal text={highlight} delay={title.split(" ").length * 0.05} wordClassName="accent" />
          </>
        )}
      </Heading>
      {description && (
        <Reveal delay={0.15}>
          <p
            className={cn(
              "max-w-2xl text-base leading-relaxed text-pretty sm:text-lg ml:leading-loose",
              tone === "dark" ? "text-sand" : "text-muted",
              centered && "mx-auto",
            )}
          >
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}
