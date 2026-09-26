import type { CSSProperties } from "react";
import { getServiceAreas, mapPoints } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";

const compass: [string, CSSProperties][] = [
  ["N", { top: "-1.75rem", left: "50%", transform: "translateX(-50%)" }],
  ["E", { right: "-1.25rem", top: "50%", transform: "translateY(-50%)" }],
  ["S", { bottom: "-1.75rem", left: "50%", transform: "translateX(-50%)" }],
  ["W", { left: "-1.5rem", top: "50%", transform: "translateY(-50%)" }],
];

export async function ServiceAreas() {
  const { locale, dict } = await getI18n();
  const t = dict.areas;

  return (
    <section className="bg-cream py-24 sm:py-32">
      <div className="container-x grid grid-cols-1 items-center gap-20 lg:grid-cols-2 lg:gap-24">
        <div>
          <SectionHeading align="left" eyebrow={t.eyebrow} title={t.title} highlight={t.highlight} description={t.description} />
          <Reveal delay={0.15}>
            <ul className="mt-10 flex flex-wrap gap-2">
              {getServiceAreas(locale).map((area) => (
                <li key={area} className="rounded-full border border-line-strong/70 bg-paper px-4 py-2 text-sm text-ink/80">
                  {area}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* A still, fine-line compass of the towns around Palakkad, placed by real bearing */}
        <div aria-hidden className="relative mx-auto aspect-square w-[calc(100%-3rem)] max-w-md">
          {[100, 70, 40].map((size) => (
            <div
              key={size}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/12"
              style={{ width: `${size}%`, height: `${size}%` }}
            />
          ))}
          <div className="absolute top-1/2 left-0 h-px w-full bg-ink/8" />
          <div className="absolute top-0 left-1/2 h-full w-px bg-ink/8" />
          {compass.map(([label, style]) => (
            <span key={label} className="absolute font-display text-sm text-muted" style={style}>
              {label}
            </span>
          ))}

          {mapPoints.map((p, i) => (
            <div key={p.name.en} className="absolute" style={{ left: `${p.left}%`, top: `${p.top}%` }}>
              <Reveal delay={0.2 + i * 0.07} y={6}>
                <span className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-gold" />
                <span className="absolute top-2 left-2.5 text-[0.7rem] whitespace-nowrap text-ink/75 sm:text-xs">
                  {p.name[locale]}
                </span>
              </Reveal>
            </div>
          ))}

          <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <span className="flex size-4 items-center justify-center rounded-full border border-ink">
              <span className="size-1.5 rounded-full bg-ink" />
            </span>
            <span className="absolute bottom-6 font-display text-lg whitespace-nowrap text-ink ml:text-base">{t.center}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
