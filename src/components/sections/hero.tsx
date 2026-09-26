"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, CalendarDays, ChevronDown, PartyPopper, Users } from "lucide-react";
import { siteConfig } from "@/config/site";
import { eventTypeOptions, formatDate, guestOptions } from "@/lib/enquiry";
import { cn, unsplash, whatsappLink } from "@/lib/utils";
import { FairyLights } from "@/components/ui/fairy-lights";
import { Magnetic } from "@/components/ui/motion";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

const slides = [
  { id: "1587271407850-8d438ca9fdf2", label: "Wedding stage" },
  { id: "1744805624954-a6686543c3ff", label: "Outdoor mandapam" },
  { id: "1577083753695-e010191bacb5", label: "Traditional lamps" },
  { id: "1756190564669-215843660e93", label: "Floral entrance" },
];

const words = ["weddings", "receptions", "birthdays", "festivals", "celebrations"];
const ease = [0.16, 1, 0.3, 1] as const;
const SLIDE_MS = 6500;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState(0);
  const [word, setWord] = useState(0);

  useEffect(() => {
    const s = window.setInterval(() => setSlide((i) => (i + 1) % slides.length), SLIDE_MS);
    const w = window.setInterval(() => setWord((i) => (i + 1) % words.length), 2600);
    return () => {
      window.clearInterval(s);
      window.clearInterval(w);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative isolate flex min-h-svh flex-col overflow-hidden pt-28 sm:pt-32"
    >
      {/* Background slideshow */}
      <motion.div className="absolute inset-0 -z-30" style={{ scale: bgScale }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={slide}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.6, ease: "easeInOut" }, scale: { duration: 8, ease: "linear" } }}
          >
            <Image
              src={unsplash(slides[slide].id, 2200)}
              alt=""
              fill
              preload={slide === 0}
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Atmosphere */}
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,rgb(11_9_8/0.72)_0%,rgb(11_9_8/0.45)_40%,rgb(11_9_8/0.88)_80%,var(--color-ink)_100%)]" />
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_80%_60%_at_20%_40%,rgb(11_9_8/0.7),transparent)]" />
      <div className="absolute -top-40 -left-40 -z-10 size-[40rem] rounded-full bg-gold-500/20 blur-[140px]" />
      <div className="absolute -right-40 bottom-0 -z-10 size-[30rem] rounded-full bg-kumkum/20 blur-[140px]" />
      <FairyLights className="-z-10" />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="container-x flex flex-1 flex-col justify-center py-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.9, ease }}
          className="glass inline-flex w-fit items-center gap-3 rounded-full py-1.5 pr-4 pl-1.5 text-xs text-sand"
        >
          <span className="rounded-full bg-gradient-gold px-2.5 py-1 text-[0.65rem] font-bold tracking-wider text-ink uppercase">
            Since {siteConfig.foundedYear}
          </span>
          Palakkad&apos;s celebration specialists
        </motion.div>

        <motion.p
          lang="ml"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="mt-7 font-malayalam text-base text-gold-200/90 sm:text-lg"
        >
          {siteConfig.taglineMl}
        </motion.p>

        <h1 className="mt-3 max-w-5xl font-display text-[clamp(2.9rem,8vw,7.2rem)] leading-[0.95] font-medium tracking-tight text-ivory">
          <span className="sr-only">
            {siteConfig.name} — event management and decorations in Palakkad, Kerala. Crafting unforgettable
            celebrations.
          </span>
          <span aria-hidden className="block overflow-hidden pb-2">
            <motion.span
              className="block"
              initial={{ y: "105%" }}
              animate={{ y: 0 }}
              transition={{ delay: 0.3, duration: 1.1, ease }}
            >
              Crafting unforgettable
            </motion.span>
          </span>
          <span aria-hidden className="relative block h-[1.05em] overflow-hidden">
            <AnimatePresence initial={false}>
              <motion.span
                key={words[word]}
                className="text-gradient-gold absolute inset-x-0 top-0 block animate-shimmer italic"
                initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }}
                animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                exit={{ y: "-100%", opacity: 0, filter: "blur(6px)" }}
                transition={{ duration: 0.8, ease }}
              >
                {words[word]}.
              </motion.span>
            </AnimatePresence>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.9, ease }}
          className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-sand/90 sm:text-lg"
        >
          Weddings, receptions, birthdays, corporate events and traditional Kerala functions — designed,
          decorated and managed end to end by the SRN team.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.9, ease }}
          className="mt-9 flex flex-wrap items-center gap-3"
        >
          <Magnetic>
            <SmartLink href="/contact" className={buttonClass({ size: "lg" })}>
              Plan my event
              <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </SmartLink>
          </Magnetic>
          <SmartLink href="/gallery" className={buttonClass({ variant: "outline", size: "lg" })}>
            Explore our work
          </SmartLink>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.05, duration: 0.9, ease }}
        className="container-x relative z-10 pb-8"
      >
        <QuickAvailability />
      </motion.div>

      <SlideIndicator active={slide} onSelect={setSlide} />

      <SmartLink
        href="#about"
        aria-label="Scroll to next section"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] tracking-[0.3em] text-stone uppercase 2xl:flex"
      >
        Scroll
        <ChevronDown className="size-4 animate-float" />
      </SmartLink>
    </section>
  );
}

function SlideIndicator({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  return (
    <div className="absolute top-1/2 right-6 z-10 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex">
      {slides.map((s, i) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={`Show slide ${i + 1}: ${s.label}`}
          aria-current={i === active}
          className="relative h-12 w-1 overflow-hidden rounded-full bg-white/15"
        >
          {i === active && (
            <motion.span
              key={`bar-${active}`}
              className="absolute inset-0 origin-top bg-gold-300"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: SLIDE_MS / 1000, ease: "linear" }}
            />
          )}
        </button>
      ))}
      <span className="mt-2 text-[0.6rem] tracking-[0.3em] text-stone uppercase [writing-mode:vertical-rl]">
        {slides[active].label}
      </span>
    </div>
  );
}

function QuickAvailability() {
  const [eventType, setEventType] = useState(eventTypeOptions[0]);
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(guestOptions[2]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = [
      "Hello SRN Decorations! Is this date available?",
      `Event: ${eventType}`,
      date && `Date: ${formatDate(date)}`,
      `Guests: ${guests}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
  }

  const field =
    "flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 transition-colors hover:bg-white/[0.04] focus-within:bg-white/[0.05] md:min-w-[9.5rem]";
  const control = "w-full min-w-0 bg-transparent text-sm font-medium text-ivory outline-none";

  return (
    <form
      onSubmit={onSubmit}
      aria-label="Check date availability on WhatsApp"
      className="glass flex w-full flex-col gap-1 rounded-3xl p-2 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)] md:flex-row md:items-center lg:max-w-[58rem]"
    >
      <label className={cn(field, "md:flex-[1.5]")}>
        <PartyPopper className="size-5 shrink-0 text-gold-300" aria-hidden />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[0.65rem] tracking-[0.2em] text-stone uppercase">Event</span>
          <select value={eventType} onChange={(e) => setEventType(e.target.value)} className={cn(control, "cursor-pointer")}>
            {eventTypeOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </span>
      </label>
      <span className="hidden h-10 w-px bg-white/10 md:block" aria-hidden />
      <label className={field}>
        <CalendarDays className="size-5 shrink-0 text-gold-300" aria-hidden />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[0.65rem] tracking-[0.2em] text-stone uppercase">Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={control}
          />
        </span>
      </label>
      <span className="hidden h-10 w-px bg-white/10 md:block" aria-hidden />
      <label className={field}>
        <Users className="size-5 shrink-0 text-gold-300" aria-hidden />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[0.65rem] tracking-[0.2em] text-stone uppercase">Guests</span>
          <select value={guests} onChange={(e) => setGuests(e.target.value)} className={cn(control, "cursor-pointer")}>
            {guestOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </span>
      </label>
      <button type="submit" className={buttonClass({ variant: "primary", size: "lg", className: "shrink-0 rounded-2xl" })}>
        <WhatsAppIcon className="size-5" />
        Check availability
      </button>
    </form>
  );
}
