"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { formatDate } from "@/lib/enquiry";
import { cn, unsplash, whatsappLink } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

const slides = [
  "1587271407850-8d438ca9fdf2",
  "1744805624954-a6686543c3ff",
  "1577083753695-e010191bacb5",
  "1756190564669-215843660e93",
];

const ease = [0.16, 1, 0.3, 1] as const;
const SLIDE_MS = 7000;

export function Hero({ eventTypes }: { eventTypes: string[] }) {
  const { dict } = useI18n();
  const t = dict.hero;
  const ref = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState(0);
  const [word, setWord] = useState(0);

  // Each slide schedules the next, so picking one by hand restarts the timer.
  useEffect(() => {
    const id = window.setTimeout(() => setSlide((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [slide]);

  useEffect(() => {
    const id = window.setInterval(() => setWord((i) => (i + 1) % t.words.length), 2800);
    return () => window.clearInterval(id);
  }, [t.words.length]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  return (
    <>
      <section
        ref={ref}
        id="top"
        className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-ink text-ivory [--accent:var(--color-gold-soft)] [--eyebrow:var(--color-gold-soft)]"
      >
        <motion.div className="absolute inset-0 -z-20" style={{ y: imageY }}>
          <AnimatePresence initial={false}>
            <motion.div
              key={slide}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.8, ease: "easeInOut" }}
            >
              <motion.div
                className="absolute inset-0"
                initial={{ scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: SLIDE_MS / 1000 + 2, ease: "linear" }}
              >
                <Image
                  src={unsplash(slides[slide], 2200)}
                  alt=""
                  fill
                  preload={slide === 0}
                  sizes="100vw"
                  className="object-cover"
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-ink/60 via-ink/25 to-ink/90" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink/55 via-ink/15 to-transparent" />

        <motion.div
          style={{ opacity: contentOpacity }}
          className="container-x grid items-end gap-12 pt-32 pb-28 sm:pb-32 lg:grid-cols-[1fr_auto] lg:pb-36"
        >
          <div className="max-w-4xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 1, ease }}
              className="eyebrow"
            >
              {t.eyebrow}
            </motion.p>

            <h1 className="t-hero mt-6 text-ivory">
              <span className="sr-only">{t.srTitle}</span>
              <motion.span
                aria-hidden
                className="block"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 1.2, ease }}
              >
                {t.titleLead}
              </motion.span>
              <motion.span
                aria-hidden
                className="relative block h-[1.12em] overflow-hidden ml:h-[1.5em]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55, duration: 1 }}
              >
                <AnimatePresence initial={false}>
                  <motion.span
                    key={word}
                    className="accent absolute inset-x-0 top-0 block"
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "-60%", opacity: 0 }}
                    transition={{ duration: 0.9, ease }}
                  >
                    {t.words[word]}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 1, ease }}
              className="mt-7 max-w-xl text-base leading-relaxed text-pretty text-ivory/80 sm:text-lg ml:leading-loose"
            >
              {t.description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 1, ease }}
              className="mt-10 flex flex-col gap-3 sm:flex-row"
            >
              <SmartLink href="/contact" className={buttonClass({ variant: "light", size: "lg" })}>
                {t.ctaPrimary}
                <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </SmartLink>
              <SmartLink href="/gallery" className={buttonClass({ variant: "outline-light", size: "lg" })}>
                {t.ctaSecondary}
              </SmartLink>
            </motion.div>
          </div>

          <SlideIndicator active={slide} onSelect={setSlide} labels={t.slides} labelTemplate={t.slideLabel} />
        </motion.div>

        <SmartLink
          href="#about"
          aria-hidden
          tabIndex={-1}
          className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 text-ivory/60 transition-colors hover:text-ivory 2xl:block"
        >
          <ChevronDown className="size-5" />
        </SmartLink>
      </section>

      <div className="relative z-10 -mt-16 sm:-mt-14">
        <div className="container-x">
          <QuickAvailability eventTypes={eventTypes} />
        </div>
      </div>
    </>
  );
}

function SlideIndicator({
  active,
  onSelect,
  labels,
  labelTemplate,
}: {
  active: number;
  onSelect: (i: number) => void;
  labels: string[];
  labelTemplate: string;
}) {
  return (
    <div className="hidden flex-col items-end gap-4 lg:flex">
      <div className="flex gap-2">
        {slides.map((id, i) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={format(labelTemplate, { n: i + 1, label: labels[i] })}
            aria-current={i === active}
            className="group relative h-8 w-12"
          >
            <span className="absolute inset-x-0 top-1/2 h-px bg-ivory/30 transition-colors group-hover:bg-ivory/60" />
            {i === active && (
              <motion.span
                key={`bar-${active}`}
                className="absolute inset-x-0 top-1/2 h-px origin-left bg-ivory"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: SLIDE_MS / 1000, ease: "linear" }}
              />
            )}
          </button>
        ))}
      </div>
      <p className="flex items-baseline gap-3 text-sm text-ivory/75">
        <span className="font-display text-lg text-ivory tabular-nums">
          {String(active + 1).padStart(2, "0")}
          <span className="text-ivory/50"> / {String(slides.length).padStart(2, "0")}</span>
        </span>
        <span className="h-px w-6 bg-ivory/40" aria-hidden />
        {labels[active]}
      </p>
    </div>
  );
}

function QuickAvailability({ eventTypes }: { eventTypes: string[] }) {
  const { locale, dict } = useI18n();
  const t = dict.hero.quick;
  const guestOptions = dict.form.guestOptions;
  const [eventType, setEventType] = useState(eventTypes[0]);
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(guestOptions[2]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = [
      t.message,
      format(t.eventLine, { value: eventType }),
      date && format(t.dateLine, { value: formatDate(date, locale) }),
      format(t.guestsLine, { value: guests }),
    ]
      .filter(Boolean)
      .join("\n");
    window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
  }

  const field = "relative flex min-w-0 flex-col gap-1.5 bg-paper px-5 py-4 transition-colors focus-within:bg-ivory";
  const label = "label text-muted";
  const control =
    "w-full min-w-0 appearance-none bg-transparent pr-6 text-[0.95rem] font-medium text-ink outline-none";

  return (
    <form
      onSubmit={onSubmit}
      aria-label={t.label}
      className="grid grid-cols-2 gap-px border border-line bg-line shadow-[0_40px_80px_-40px_rgb(27_24_21/0.45)] lg:grid-cols-[1.5fr_1fr_1fr_auto]"
    >
      <label className={cn(field, "col-span-2 lg:col-span-1")}>
        <span className={label}>{t.event}</span>
        <select value={eventType} onChange={(e) => setEventType(e.target.value)} className={cn(control, "cursor-pointer")}>
          {eventTypes.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-5 bottom-5 size-4 text-muted" aria-hidden />
      </label>
      <label className={field}>
        <span className={label}>{t.date}</span>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={cn(control, "pr-0")} />
      </label>
      <label className={field}>
        <span className={label}>{t.guests}</span>
        <select value={guests} onChange={(e) => setGuests(e.target.value)} className={cn(control, "cursor-pointer")}>
          {guestOptions.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-5 bottom-5 size-4 text-muted" aria-hidden />
      </label>
      <button
        type="submit"
        className={buttonClass({ size: "lg", className: "col-span-2 px-8 lg:col-span-1" })}
      >
        <WhatsAppIcon className="size-4 text-gold-soft" />
        {t.submit}
      </button>
    </form>
  );
}
