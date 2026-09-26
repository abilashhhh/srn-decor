import { Quote } from "lucide-react";
import { testimonials } from "@/data/content";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/section-heading";

function initials(name: string) {
  return name
    .split(/[\s&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function Card({ t, hidden }: { t: (typeof testimonials)[number]; hidden?: boolean }) {
  return (
    <figure
      aria-hidden={hidden}
      className="relative flex w-[20rem] shrink-0 flex-col justify-between rounded-[1.75rem] border border-white/10 bg-ink-2 p-7 transition-colors duration-500 hover:border-gold-400/40 sm:w-[24rem]"
    >
      <Quote className="size-8 text-gold-400/40" aria-hidden />
      <blockquote className="mt-4 font-display text-xl leading-snug text-ivory/95 sm:text-[1.35rem]">
        “{t.quote}”
      </blockquote>
      <figcaption className="mt-7 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-gradient-gold text-sm font-bold text-ink">
          {initials(t.name)}
        </span>
        <span>
          <span className="block text-sm font-semibold text-ivory">{t.name}</span>
          <span className="block text-xs text-stone">
            {t.event} · {t.place}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  const half = Math.ceil(testimonials.length / 2);
  const rows = [testimonials.slice(0, half), testimonials.slice(half)];

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading
          eyebrow="Kind words"
          title="Loved by families"
          highlight="across Palakkad."
          description="Every event is personal. Here's what some of the families we've worked with have to say."
        />
      </div>

      <div className="mt-16 space-y-5">
        {rows.map((row, r) => (
          <div key={r} className="group flex overflow-hidden mask-fade-x">
            <div
              className={cn(
                "flex shrink-0 gap-5 pr-5 group-hover:[animation-play-state:paused]",
                r === 0 ? "animate-marquee" : "animate-marquee-reverse",
              )}
              style={{ animationDuration: "60s" }}
            >
              {[...row, ...row, ...row, ...row].map((t, i) => (
                <Card key={`${t.name}-${i}`} t={t} hidden={i >= row.length} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
