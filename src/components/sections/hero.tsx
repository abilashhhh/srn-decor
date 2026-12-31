"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useI18n } from "@/i18n/client";
import { photo } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";

const HERO_PHOTO = "/gallery/gold-mandapam.jpg";
const ease = [0.16, 1, 0.3, 1] as const;

/** A full-screen photograph with the promise on the left, shaded so the words always read. */
export function Hero() {
  const { dict } = useI18n();
  const t = dict.hero;
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, delay, ease },
  });

  return (
    <section
      id="top"
      ref={ref}
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#0b1410] text-on-band [--focus:var(--band-accent)]"
    >
      <motion.div className="absolute inset-0 -z-20" style={reduced ? undefined : { y }}>
        <Image
          src={photo(HERO_PHOTO, 2600)}
          alt=""
          fill
          preload
          sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
          className="hero-zoom object-cover object-[52%_60%] lg:object-[50%_62%]"
        />
      </motion.div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(11_20_16/0.94),rgb(11_20_16/0.66)_50%,rgb(11_20_16/0.38)_80%,rgb(11_20_16/0.6))] lg:bg-[linear-gradient(to_right,rgb(11_20_16/0.9),rgb(11_20_16/0.62)_38%,rgb(11_20_16/0)_72%),linear-gradient(to_top,rgb(11_20_16/0.7),transparent_45%,transparent_78%,rgb(11_20_16/0.55))]"
      />

      <div className="container-x pt-32 pb-28 sm:pb-32 lg:pb-36">
        <motion.h1 {...rise(0.1)} className="t-hero max-w-[17ch] ml:max-w-[17ch]">
          {t.title}
        </motion.h1>
        <motion.p {...rise(0.25)} className="mt-6 max-w-xl text-[1.0625rem] text-pretty text-on-band/90 sm:text-lg ml:text-base">
          {t.description}
        </motion.p>
        <motion.div {...rise(0.4)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <SmartLink href="/gallery" className={buttonClass({ variant: "band", size: "lg" })}>
            {t.ctaSecondary}
            <ArrowRight className="size-4.5 transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden />
          </SmartLink>
          <SmartLink href="/contact" className={buttonClass({ variant: "outline-band", size: "lg" })}>
            {t.ctaPrimary}
          </SmartLink>
        </motion.div>
      </div>

      <SmartLink
        href="/#availability"
        className="absolute right-12 bottom-28 hidden flex-col items-center gap-3 text-sm text-on-band/85 hover:text-on-band lg:flex"
      >
        {t.scroll}
        <span aria-hidden className="scroll-cue block h-16 w-px bg-band-accent" />
      </SmartLink>
    </section>
  );
}
