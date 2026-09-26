"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { processSteps } from "@/data/content";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";

export function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div
        aria-hidden
        className="absolute top-1/3 left-1/2 -z-10 h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-gold-500/[0.07] blur-[120px]"
      />
      <div className="container-x">
        <SectionHeading
          eyebrow="How it works"
          title="From first call to"
          highlight="final applause."
          description="A calm, transparent process — you always know what's happening and what comes next."
        />

        <ol ref={ref} className="relative mx-auto mt-20 max-w-4xl">
          {/* Track + animated progress line */}
          <div aria-hidden className="absolute top-0 bottom-0 left-6 w-px bg-white/10 md:left-1/2" />
          <motion.div
            aria-hidden
            style={{ scaleY }}
            className="absolute top-0 bottom-0 left-6 w-px origin-top bg-linear-to-b from-gold-200 via-gold-400 to-marigold md:left-1/2"
          />

          {processSteps.map((step, i) => {
            const right = i % 2 === 1;
            return (
              <li key={step.title} className="relative grid grid-cols-[3rem_1fr] gap-6 pb-14 last:pb-0 md:grid-cols-2 md:gap-16">
                <span className="relative z-10 flex size-12 items-center justify-center rounded-full border border-gold-400/40 bg-ink text-gold-200 shadow-[0_0_30px_rgb(220_178_92/0.25)] md:absolute md:left-1/2 md:-translate-x-1/2">
                  <Icon name={step.icon} className="size-5" />
                </span>
                <Reveal
                  className={cn("md:col-span-1", right ? "md:col-start-2" : "md:col-start-1 md:text-right")}
                  y={20}
                >
                  <p className="text-xs font-semibold tracking-[0.3em] text-gold-400 uppercase">Step 0{i + 1}</p>
                  <h3 className="mt-2 font-display text-3xl text-ivory">{step.title}</h3>
                  <p className={cn("mt-3 max-w-sm text-sm leading-relaxed text-sand/75", !right && "md:ml-auto")}>
                    {step.text}
                  </p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
