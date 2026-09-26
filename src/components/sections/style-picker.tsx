"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { DecorStyle } from "@/data/styles";
import { cn, unsplash } from "@/lib/utils";
import { Reveal } from "@/components/ui/motion";
import { SmartLink } from "@/components/ui/smart-link";

const src = (id: string, w: number) => (id.startsWith("/") ? id : unsplash(id, w));

function Palette({ colors, label }: { colors: string[]; label: string }) {
  return (
    <span className="flex items-center gap-3">
      <span className="label text-muted">{label}</span>
      <span className="flex -space-x-1.5" aria-hidden>
        {colors.map((c) => (
          <span key={c} className="size-5 rounded-full border border-ink/10 ring-2 ring-ivory" style={{ background: c }} />
        ))}
      </span>
    </span>
  );
}

/** Desktop: pick a style from the list and its photograph fades in. Phones: swipeable cards. */
export function StylePicker({ styles, paletteLabel, cta }: { styles: DecorStyle[]; paletteLabel: string; cta: string }) {
  const [active, setActive] = useState(0);

  return (
    <>
      <div className="mt-16 hidden gap-16 lg:grid lg:grid-cols-[1fr_1.1fr] xl:gap-24">
        <ol className="border-t border-line" role="tablist" aria-orientation="vertical">
          {styles.map((style, i) => {
            const selected = i === active;
            return (
              <li key={style.name} className="border-b border-line">
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="style-panel"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className="group flex w-full items-baseline gap-6 py-7 text-left"
                >
                  <span className={cn("font-display text-lg tabular-nums transition-colors", selected ? "text-gold" : "text-muted")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "font-display text-[2.4rem] leading-tight transition-colors duration-500 ml:text-3xl ml:leading-normal",
                      selected ? "text-ink" : "text-ink/35 group-hover:text-ink/60",
                    )}
                  >
                    {style.name}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {selected && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-6 pb-8 pl-12">
                        <p className="max-w-md leading-relaxed text-muted ml:leading-loose">{style.text}</p>
                        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                          <Palette colors={style.palette} label={paletteLabel} />
                          <SmartLink href="/contact" className="link-underline inline-flex items-center gap-2 pb-0.5 text-sm font-medium text-ink">
                            {cta} <ArrowRight className="size-4" />
                          </SmartLink>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>

        <Reveal className="self-start lg:sticky lg:top-28">
          <div id="style-panel" role="tabpanel" className="relative aspect-4/5 overflow-hidden bg-cream">
            {styles.map((style, i) => (
              <Image
                key={style.image}
                src={src(style.image, 1200)}
                alt={style.name}
                fill
                sizes="45vw"
                className={cn(
                  "object-cover transition-[opacity,transform] duration-[1.1s] ease-out-expo",
                  i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0",
                )}
              />
            ))}
            <span aria-hidden className="pointer-events-none absolute inset-4 border border-ivory/40" />
            <span className="absolute bottom-8 left-8 font-display text-2xl text-ivory drop-shadow ml:text-xl">
              {styles[active].name}
            </span>
          </div>
        </Reveal>
      </div>

      {/* Phones and tablets */}
      <ul className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:hidden">
        {styles.map((style, i) => (
          <li key={style.name} className="w-[82%] shrink-0 snap-start sm:w-[46%]">
            <div className="relative aspect-4/5 overflow-hidden bg-cream">
              <Image src={src(style.image, 800)} alt={style.name} fill sizes="(min-width: 640px) 46vw, 82vw" className="object-cover" />
              <span aria-hidden className="pointer-events-none absolute inset-3 border border-ivory/40" />
            </div>
            <p className="mt-5 font-display text-sm text-gold tabular-nums">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="t-h3 mt-1 text-ink">{style.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted ml:leading-loose">{style.text}</p>
            <div className="mt-4">
              <Palette colors={style.palette} label={paletteLabel} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
