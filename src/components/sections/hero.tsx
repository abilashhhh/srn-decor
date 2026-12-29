"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { ArrowRight, ChevronDown, Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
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

const SLIDE_MS = 6000;

/** The heading beside a photograph that hangs from the top of the page like a scalloped pandal cloth. */
export function Hero({ eventTypes }: { eventTypes: string[] }) {
  const { dict } = useI18n();
  const t = dict.hero;

  return (
    <section id="top" className="pt-16 lg:pt-20">
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_54%] lg:gap-14">
        <div className="order-2 px-5 pt-8 sm:px-8 lg:order-1 lg:self-center lg:py-8 lg:pr-0 lg:pl-[max(3rem,calc((100vw-84rem)/2+3rem))]">
          <h1 className="t-hero text-fg">
            <span className="sr-only">{t.srTitle}</span>
            <span aria-hidden>
              {t.titleLead} <span className="text-brand">{t.titleAccent}</span>
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-pretty text-fg-2 ml:text-base">{t.description}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <SmartLink href="/contact" className={buttonClass({ size: "lg" })}>
              {t.ctaPrimary}
              <ArrowRight className="size-4.5 transition-transform duration-200 group-hover/btn:translate-x-1" aria-hidden />
            </SmartLink>
            <SmartLink href="/gallery" className={buttonClass({ variant: "outline", size: "lg" })}>
              {t.ctaSecondary}
            </SmartLink>
          </div>
        </div>
        <Slides />
      </div>

      <div className="container-x mt-10 lg:mt-6">
        <QuickAvailability eventTypes={eventTypes} />
      </div>
    </section>
  );
}

/** Four photographs that change on their own until the visitor pauses or picks one. */
function Slides() {
  const { dict } = useI18n();
  const t = dict.hero;
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  // Slides are only downloaded once they are about to be shown.
  const [loaded, setLoaded] = useState([0]);
  const running = playing && !reduced;

  function show(i: number) {
    setLoaded((prev) => [...new Set([...prev, i, (i + 1) % slides.length])]);
    setActive(i);
  }

  useEffect(() => {
    if (!running) return;
    const preload = window.setTimeout(() => {
      setLoaded((prev) => [...new Set([...prev, (active + 1) % slides.length])]);
    }, SLIDE_MS / 3);
    const next = window.setTimeout(() => setActive((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => {
      window.clearTimeout(preload);
      window.clearTimeout(next);
    };
  }, [active, running]);

  return (
    <div className="order-1 min-w-0 lg:order-2">
      <div className="relative h-[42svh] min-h-64 scallop-b overflow-hidden bg-band lg:h-[clamp(24rem,calc(100svh-19rem),44rem)]">
        {slides.map((id, i) =>
          loaded.includes(i) ? (
            <Image
              key={id}
              src={unsplash(id, 1800)}
              alt={i === active ? t.slides[i] : ""}
              fill
              preload={i === 0}
              sizes="(min-width: 1024px) 54vw, 100vw"
              className={cn(
                "object-cover transition-opacity duration-1000 ease-in-out",
                i === active ? "opacity-100" : "opacity-0",
              )}
            />
          ) : null,
        )}
      </div>
      <div className="flex items-center gap-1 px-3 pt-2 sm:px-6 lg:px-0 lg:pr-6">
        <button
          type="button"
          onClick={() => setPlaying(!running)}
          aria-label={running ? t.pause : t.play}
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full text-fg-2 transition-colors hover:bg-tint hover:text-fg",
            reduced && "hidden",
          )}
        >
          {running ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
        </button>
        <div className="no-scrollbar flex min-w-0 gap-1 overflow-x-auto">
          {t.slides.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setPlaying(false);
                show(i);
              }}
              aria-label={format(t.slideLabel, { n: i + 1, label })}
              aria-current={i === active}
              className={cn(
                "h-11 shrink-0 rounded-full px-3.5 text-[0.9375rem] whitespace-nowrap transition-colors",
                i === active ? "bg-brand-soft text-fg" : "text-fg-2 hover:text-fg",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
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

  const field = "relative flex min-w-0 flex-col gap-0.5 px-5 py-3.5 lg:border-r lg:border-hair";
  const control =
    "h-8 w-full min-w-0 cursor-pointer appearance-none truncate rounded-sm bg-transparent pr-6 font-medium text-fg";
  const chevron = "pointer-events-none absolute right-5 bottom-5.5 size-4 text-fg-2";

  return (
    <form
      onSubmit={onSubmit}
      aria-label={t.label}
      className="grid grid-cols-2 items-center rounded-3xl border border-hair bg-surface lg:grid-cols-[1.4fr_1fr_1fr_auto]"
    >
      <label className={cn(field, "col-span-2 border-b border-hair lg:col-span-1 lg:border-b-0")}>
        <span className="label text-fg-2">{t.event}</span>
        <select value={eventType} onChange={(e) => setEventType(e.target.value)} className={control}>
          {eventTypes.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className={chevron} aria-hidden />
      </label>
      <label className={cn(field, "border-r border-hair")}>
        <span className="label text-fg-2">{t.date}</span>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={cn(control, "pr-0")} />
      </label>
      <label className={field}>
        <span className="label text-fg-2">{t.guests}</span>
        <select value={guests} onChange={(e) => setGuests(e.target.value)} className={control}>
          {guestOptions.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className={chevron} aria-hidden />
      </label>
      <div className="col-span-2 p-3 pt-0 lg:col-span-1 lg:pt-3">
        <button type="submit" className={buttonClass({ variant: "outline", size: "lg", className: "w-full" })}>
          <WhatsAppIcon className="size-5 text-whatsapp" />
          {t.submit}
        </button>
      </div>
    </form>
  );
}
