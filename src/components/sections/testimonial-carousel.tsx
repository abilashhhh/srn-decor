"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Testimonial } from "@/data/content";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** One review at a time. */
export function TestimonialCarousel({ items }: { items: Testimonial[] }) {
  const { dict } = useI18n();
  const t = dict.testimonials;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [interacted, setInteracted] = useState(false);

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
      className="mx-auto mt-10 max-w-3xl text-center"
    >
      <div className="relative min-h-[16rem] sm:min-h-[14rem]" aria-live={interacted ? "polite" : "off"}>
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
            <blockquote className="t-quote text-balance text-fg">{item.quote}</blockquote>
            <figcaption className="mt-8">
              {item.photo && (
                <Image src={item.photo} alt="" width={64} height={64} className="mx-auto mb-4 size-16 rounded-full object-cover" />
              )}
              <span className="block font-medium text-fg">{item.name}</span>
              <span className="mt-1 block text-base text-fg-2">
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
          className="flex size-11 items-center justify-center rounded-full border border-edge text-fg transition-colors hover:border-fg"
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
                  "block h-0.5 rounded-full transition-all duration-500",
                  i === index ? "w-8 bg-gold" : "w-4 bg-edge group-hover:bg-fg",
                )}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={t.next}
          className="flex size-11 items-center justify-center rounded-full border border-edge text-fg transition-colors hover:border-fg"
        >
          <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
