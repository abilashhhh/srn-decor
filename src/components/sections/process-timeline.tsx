"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { format } from "@/i18n/config";
import { Icon, type IconName } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/motion";

/** Steps joined by a gold thread that draws itself as you scroll. */
export function ProcessTimeline({
  steps,
  stepLabel,
}: {
  steps: { title: string; text: string; icon: IconName }[];
  stepLabel: string;
}) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative mt-16 grid gap-12 sm:mt-20 lg:grid-cols-5 lg:gap-8">
      {/* Track, then the drawn thread: vertical on phones, horizontal on desktop */}
      <span aria-hidden className="absolute top-0 bottom-0 left-[1.3rem] w-px bg-ivory/15 lg:top-[1.3rem] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto" />
      <motion.span aria-hidden style={{ scaleY: progress }} className="absolute top-0 bottom-0 left-[1.3rem] w-px origin-top bg-gold-soft lg:hidden" />
      <motion.span aria-hidden style={{ scaleX: progress }} className="absolute top-[1.3rem] right-0 left-0 hidden h-px origin-left bg-gold-soft lg:block" />

      {steps.map((step, i) => (
        <li key={step.title} className="relative grid grid-cols-[2.6rem_1fr] gap-6 lg:block">
          <span className="relative z-10 flex size-[2.6rem] items-center justify-center rounded-full border border-gold-soft/50 bg-ink text-gold-soft">
            <Icon name={step.icon} className="size-4" strokeWidth={1.5} />
          </span>
          <Reveal delay={i * 0.08} y={16} className="lg:mt-9 lg:pr-4">
            <p className="label text-gold-soft">{format(stepLabel, { n: String(i + 1).padStart(2, "0") })}</p>
            <h3 className="t-h3 mt-3 text-ivory">{step.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-sand ml:leading-loose">{step.text}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
