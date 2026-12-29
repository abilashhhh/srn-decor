import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/motion";

export function SectionHeading({
  title,
  highlight,
  description,
  align = "left",
  tone = "page",
  className,
}: {
  title: string;
  /** Second half of the heading; it continues the title. */
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  /** `band` for headings on deep green sections. */
  tone?: "page" | "band";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <Reveal className={cn("flex flex-col gap-5", centered && "items-center text-center", className)}>
      <h2 className={cn("t-h2 max-w-3xl", tone === "band" ? "text-on-band" : "text-fg")}>
        {title}
        {highlight && ` ${highlight}`}
      </h2>
      {description && (
        <p className={cn("max-w-xl text-[1.0625rem] text-pretty ml:text-base", tone === "band" ? "text-on-band-2" : "text-fg-2")}>
          {description}
        </p>
      )}
    </Reveal>
  );
}
