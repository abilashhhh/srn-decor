import { Sparkle } from "lucide-react";
import { cn } from "@/lib/utils";

const rowA = ["Weddings", "Receptions", "Engagements", "Haldi & Mehendi", "Birthdays", "Baby Showers", "Noolukettu"];
const rowB = ["Corporate Events", "Stage & Lighting", "Onam Pookalam", "Gruhapravesham", "Temple Festivals", "Annual Days", "Anniversaries"];

function Row({ items, reverse = false, className }: { items: string[]; reverse?: boolean; className?: string }) {
  const content = [...items, ...items];
  return (
    <div className={cn("flex overflow-hidden mask-fade-x", className)}>
      <ul
        className={cn(
          "flex shrink-0 items-center gap-10 pr-10 whitespace-nowrap",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
        )}
      >
        {[...content, ...content].map((item, i) => (
          <li key={`${item}-${i}`} aria-hidden={i >= items.length} className="flex items-center gap-10">
            <span>{item}</span>
            <Sparkle className="size-4 text-gold-400" aria-hidden />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Marquee() {
  return (
    <section aria-label="Occasions we decorate" className="relative -rotate-1 border-y border-gold-400/15 bg-ink-2/80 py-6 sm:py-8">
      <Row items={rowA} className="font-display text-3xl text-ivory italic sm:text-5xl" />
      <Row
        items={rowB}
        reverse
        className="mt-3 text-sm font-semibold tracking-[0.3em] text-gold-300/70 uppercase sm:mt-4 sm:text-base"
      />
    </section>
  );
}
