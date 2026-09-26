"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Testimonial } from "@/data/content";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

const ADVANCE_MS = 8000;

/** One review at a time; advances on its own until the visitor takes over. */
export function TestimonialCarousel({ items }: { items: Testimonial[] }) {
  const { dict } = useI18n();
  const t = dict.testimonials;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [interacted, setInteracted] = useState(false);

  useEffect(() => {
    if (paused || interacted) return;
    const id = window.setTimeout(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % items.length);
    }, ADVANCE_MS);
    return () => window.clearTimeout(id);
  }, [index, paused, interacted, items.length]);

  function go(delta: number) {
    setInteracted(true);
    setDirection(delta);
    setIndex((i) => (i + delta + items.length) % items.length);
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  }

  const item = items[index];

  return (
    <div
      className="mx-auto mt-14 max-w-4xl text-center sm:mt-16"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span aria-hidden className="block font-display text-8xl leading-[0.6] text-gold">
        &ldquo;
      </span>

      <div className="relative mt-6 min-h-[16rem] sm:min-h-[14rem]" aria-live={interacted ? "polite" : "off"}>
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.figure
            key={index}
            custom={direction}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 30 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -30 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.3}
            onDragEnd={onDragEnd}
            className="cursor-grab touch-pan-y active:cursor-grabbing"
          >
            <blockquote className="t-quote text-balance text-ink">{item.quote}</blockquote>
            <figcaption className="mt-8">
              <span className="block font-medium text-ink">{item.name}</span>
              <span className="mt-1 block text-sm text-muted">
                {item.event} · {item.place}
              </span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      <div className="mt-10 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={t.previous}
          className="flex size-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex items-center gap-2">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setInteracted(true);
                setDirection(i > index ? 1 : -1);
                setIndex(i);
              }}
              aria-label={format(t.goTo, { n: i + 1 })}
              aria-current={i === index}
              className="group flex h-8 items-center"
            >
              <span
                className={cn(
                  "block h-px transition-all duration-500",
                  i === index ? "w-8 bg-ink" : "w-4 bg-line-strong group-hover:bg-ink/50",
                )}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={t.next}
          className="flex size-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory"
        >
          <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
