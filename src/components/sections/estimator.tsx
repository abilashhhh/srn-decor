"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { motion, useSpring, useTransform } from "motion/react";
import { ArrowRight, Check, Info } from "lucide-react";
import {
  estimate,
  estimatorAddons,
  estimatorEvents,
  estimatorTiers,
  guestRange,
  type EstimatorAddonId,
  type EstimatorTierId,
} from "@/data/estimator";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cn, formatINR, whatsappLink } from "@/lib/utils";
import { scrollToHash } from "@/lib/lenis";
import { Reveal } from "@/components/ui/motion";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

function AnimatedINR({ value, className }: { value: number; className?: string }) {
  const spring = useSpring(value, { stiffness: 90, damping: 22 });
  const text = useTransform(spring, (v) => formatINR(Math.round(v / 100) * 100));
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return <motion.span className={className}>{text}</motion.span>;
}

/** The interactive part of the budget estimator section. */
export function Estimator() {
  const { locale, dict } = useI18n();
  const t = dict.estimator;
  const [eventId, setEventId] = useState(estimatorEvents[0].id);
  const [tierId, setTierId] = useState<EstimatorTierId>("premium");
  const [guests, setGuests] = useState(guestRange.default);
  const [addons, setAddons] = useState<EstimatorAddonId[]>(["entrance", "lighting"]);

  const result = useMemo(() => estimate({ eventId, tierId, guests, addons }), [eventId, tierId, guests, addons]);
  const selectedAddons = estimatorAddons.filter((a) => addons.includes(a.id));
  const fill = ((guests - guestRange.min) / (guestRange.max - guestRange.min)) * 100;
  const range = `${formatINR(result.low)} – ${formatINR(result.high)}`;

  const summary = [
    t.message.intro,
    "",
    format(t.message.event, { value: result.event.label[locale] }),
    format(t.message.guests, { value: guests }),
    format(t.message.style, { value: result.tier.label[locale] }),
    format(t.message.addons, {
      value: selectedAddons.length ? selectedAddons.map((a) => a.label[locale]).join(", ") : t.none,
    }),
    format(t.message.estimate, { value: range }),
    "",
    t.message.outro,
  ].join("\n");

  const contactHref = `/contact?${new URLSearchParams({
    service: result.event.service,
    guests: String(guests),
    estimate: range,
    style: result.tier.label[locale],
  }).toString()}`;

  function toggleAddon(id: EstimatorAddonId) {
    setAddons((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  }

  const legend = "t-h3 text-fg";

  return (
    <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_27rem]">
      {/* Controls */}
      <Reveal className="relative flex flex-col gap-10 rounded-3xl border border-hair bg-surface p-6 sm:p-10">
        <fieldset>
          <legend className={legend}>
            {t.eventType}
          </legend>
          <div className="mt-5 flex flex-wrap gap-2">
            {estimatorEvents.map((e) => {
              const active = eventId === e.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setEventId(e.id)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-11 rounded-full border px-4.5 py-2 text-base leading-snug transition-colors",
                    active ? "border-brand bg-brand text-on-brand" : "border-hair text-fg hover:border-edge",
                  )}
                >
                  {e.label[locale]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <div className="flex items-end justify-between gap-4">
            <label htmlFor="guests" className={legend}>
              {t.guests}
            </label>
            <span className="text-3xl leading-none font-medium text-fg tabular-nums">
              {guests}
              {guests >= guestRange.max ? "+" : ""}
            </span>
          </div>
          <input
            id="guests"
            type="range"
            min={guestRange.min}
            max={guestRange.max}
            step={guestRange.step}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="range-ink mt-4 w-full"
            style={{ "--fill": `${fill}%` } as CSSProperties}
          />
          <div className="flex justify-between text-[0.9375rem] text-fg-2">
            <span>{guestRange.min}</span>
            <span>{guestRange.max}+</span>
          </div>
        </div>

        <fieldset>
          <legend className={legend}>
            {t.style}
          </legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {estimatorTiers.map((tier) => {
              const active = tierId === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setTierId(tier.id)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-2xl border p-5 text-left transition-colors",
                    active ? "border-brand bg-brand-soft" : "border-hair hover:border-edge",
                  )}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="t-h3 text-fg">{tier.label[locale]}</span>
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                        active ? "border-brand bg-brand text-on-brand" : "border-edge",
                      )}
                    >
                      {active && <Check className="size-3" strokeWidth={3} />}
                    </span>
                  </span>
                  <span className="mt-2 block text-[0.9375rem] leading-normal text-fg-2">{tier.blurb[locale]}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className={legend}>
            {t.addons}
          </legend>
          <div className="mt-5 grid gap-x-8 sm:grid-cols-2">
            {estimatorAddons.map((a) => {
              const active = addons.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleAddon(a.id)}
                  aria-pressed={active}
                  className="flex items-center gap-3 border-b border-hair py-3.5 text-left text-base transition-colors hover:border-edge"
                >
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
                      active ? "border-brand bg-brand text-on-brand" : "border-edge",
                    )}
                  >
                    {active && <Check className="size-3" strokeWidth={3} />}
                  </span>
                  <span className={cn("flex-1 leading-snug", active ? "text-fg" : "text-fg")}>{a.label[locale]}</span>
                  <span className="text-[0.9375rem] text-fg-2 tabular-nums">+{formatINR(a.price)}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Phones: keep the live estimate in view while choosing */}
        <div className="sticky bottom-19 z-10 -mx-2 flex items-center justify-between gap-3 rounded-2xl bg-band px-5 py-3 text-on-band md:bottom-6 md:mr-14 lg:hidden">
          <span className="min-w-0">
            <span className="label block text-band-accent">{t.estimateShort}</span>
            <span className="block text-base font-medium whitespace-nowrap tabular-nums">{range}</span>
          </span>
          <button
            type="button"
            onClick={() => scrollToHash("#estimate-result")}
            className="label shrink-0 border-b border-on-band-2/60 pb-0.5 text-on-band"
          >
            {t.details}
          </button>
        </div>
      </Reveal>

      {/* Result */}
      <Reveal delay={0.1} className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
        <div id="estimate-result" className="rounded-3xl bg-band p-7 text-on-band [--focus:var(--band-accent)] sm:p-9">
          <p className="label text-band-accent">{t.yourEstimate}</p>
          <p className="mt-6 text-4xl leading-tight font-medium sm:text-[2.6rem]" aria-live="polite">
            <span className="block">
              <AnimatedINR value={result.low} className="tabular-nums" />
              {t.rangeLowSuffix && <span className="ml-3 text-base font-normal text-on-band-2">{t.rangeLowSuffix}</span>}
            </span>
            <span className="block">
              {t.rangeHighPrefix && <span className="mr-3 text-base font-normal text-on-band-2">{t.rangeHighPrefix}</span>}
              <AnimatedINR value={result.high} className="text-band-accent tabular-nums" />
              {t.rangeHighSuffix && <span className="ml-3 text-base font-normal text-on-band-2">{t.rangeHighSuffix}</span>}
            </span>
          </p>

          <dl className="mt-8 space-y-3 border-t border-on-band-2/25 pt-6 text-base">
            {[
              [t.summaryEvent, result.event.label[locale]],
              [t.summaryGuests, `~${guests}`],
              [t.summaryStyle, result.tier.label[locale]],
              [t.summaryAddons, selectedAddons.length ? format(t.selected, { n: selectedAddons.length }) : t.none],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4">
                <dt className="text-on-band-2">{k}</dt>
                <dd className="text-right font-medium text-on-band">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 grid gap-3">
            <a
              href={whatsappLink(summary)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ variant: "band", size: "lg" })}
            >
              <WhatsAppIcon className="size-4" /> {t.getQuote}
            </a>
            <SmartLink href={contactHref} className={buttonClass({ variant: "outline-band", size: "lg" })}>
              {dict.common.bookConsultation} <ArrowRight className="size-4" />
            </SmartLink>
          </div>

          <p className="mt-6 flex gap-2 text-[0.9375rem] leading-normal text-on-band-2">
            <Info className="mt-1 size-4 shrink-0" aria-hidden />
            {t.disclaimer}
          </p>
        </div>
      </Reveal>
    </div>
  );
}
