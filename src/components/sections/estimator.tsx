"use client";

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useSpring, useTransform } from "motion/react";
import { ArrowRight, Check, ChevronDown, Info } from "lucide-react";
import { siteConfig } from "@/config/site";
import { towns } from "@/data/content";
import {
  budgetRange,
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
import { cn, formatINR } from "@/lib/utils";
import { scrollToHash } from "@/lib/lenis";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { WhatsAppLink } from "@/components/ui/contact-links";

/** Rolls to the new amount; the exact figure is always in the page for screen readers. */
export function AnimatedINR({ value, className }: { value: number; className?: string }) {
  const spring = useSpring(value, { stiffness: 110, damping: 24 });
  const text = useTransform(spring, (v) => formatINR(Math.round(v / 100) * 100));
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return (
    <span className={cn("tabular-nums", className)}>
      <span className="sr-only">{formatINR(value)}</span>
      <motion.span aria-hidden>{text}</motion.span>
    </span>
  );
}

function Slider({
  id,
  label,
  output,
  range,
  value,
  ends,
  onChange,
}: {
  id: string;
  label: string;
  output: string;
  range: { min: number; max: number; step: number };
  value: number;
  ends: [string, string];
  onChange: (value: number) => void;
}) {
  const fill = ((value - range.min) / (range.max - range.min)) * 100;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-4">
        <label htmlFor={id} className="t-h3 text-fg">
          {label}
        </label>
        <output htmlFor={id} className="text-2xl leading-tight font-semibold text-fg tabular-nums">
          {output}
        </output>
      </div>
      <input
        id={id}
        type="range"
        {...range}
        value={value}
        aria-valuetext={output}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range-ink mt-3 w-full"
        style={{ "--fill": `${fill}%` } as CSSProperties}
      />
      <div className="flex justify-between text-sm text-fg-2">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  );
}

function Tick({ on, round = false }: { on: boolean; round?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-5 shrink-0 items-center justify-center border transition-colors",
        round ? "rounded-full" : "rounded",
        on ? "border-brand bg-brand text-on-brand" : "border-edge",
      )}
    >
      {on && <Check className="size-3" strokeWidth={3} />}
    </span>
  );
}

export type EstimatorStart = { eventId?: string; tierId?: EstimatorTierId; guests?: number; addons?: EstimatorAddonId[] };

/** The interactive part of the budget estimator section. */
export function Estimator({ start }: { start?: EstimatorStart }) {
  const { locale, dict } = useI18n();
  const t = dict.estimator;
  const [eventId, setEventId] = useState(start?.eventId ?? estimatorEvents[0].id);
  const [tierId, setTierId] = useState<EstimatorTierId>(start?.tierId ?? "premium");
  const [guests, setGuests] = useState(start?.guests ?? guestRange.default);
  const [budget, setBudget] = useState(budgetRange.default);
  const [place, setPlace] = useState("palakkad");
  const [addons, setAddons] = useState<EstimatorAddonId[]>(start?.addons ?? ["entrance", "lighting"]);

  const result = useMemo(() => estimate({ eventId, tierId, guests, addons }), [eventId, tierId, guests, addons]);
  const selectedAddons = estimatorAddons.filter((a) => addons.includes(a.id));
  const range = `${formatINR(result.low)} – ${formatINR(result.high)}`;
  const placeName = towns.find((town) => town.id === place)?.name[locale] ?? t.otherPlace;
  const over = result.low - budget;

  const summary = [
    t.message.intro,
    "",
    format(t.message.event, { value: result.event.label[locale] }),
    format(t.message.guests, { value: guests }),
    format(t.message.style, { value: result.tier.label[locale] }),
    format(t.message.location, { value: placeName }),
    format(t.message.addons, {
      value: selectedAddons.length ? selectedAddons.map((a) => a.label[locale]).join(", ") : t.none,
    }),
    format(t.message.estimate, { value: range }),
    format(t.message.budget, { value: formatINR(budget) }),
    "",
    t.message.outro,
  ].join("\n");

  const contactHref = `/contact?${new URLSearchParams({
    service: result.event.service,
    guests: String(guests),
    place: placeName,
    message: summary,
  }).toString()}`;

  function toggleAddon(id: EstimatorAddonId) {
    setAddons((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  }

  const lines: [string, number][] = [
    [t.lineBase, result.parts.base],
    [t.lineGuests, result.parts.guests],
    ...(result.parts.tier > 0 ? [[format(t.lineTier, { tier: result.tier.label[locale] }), result.parts.tier] as [string, number]] : []),
    ...selectedAddons.map((a) => [a.label[locale], a.price] as [string, number]),
  ];
  const facts: [string, ReactNode][] = [
    [t.summaryEvent, result.event.label[locale]],
    [t.summaryStyle, result.tier.label[locale]],
    [t.summaryGuests, `${guests}${guests >= guestRange.max ? "+" : ""}`],
    [t.location, placeName],
  ];

  return (
    <div className="mt-12 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_27rem] xl:gap-8">
      {/* Controls */}
      <div className="relative flex flex-col gap-11 rounded-3xl bg-surface p-6 sm:p-10">
        <fieldset>
          <legend className="t-h3 text-fg">{t.eventType}</legend>
          <div className="mt-4 flex flex-wrap gap-2">
            {estimatorEvents.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setEventId(e.id)}
                aria-pressed={eventId === e.id}
                className={cn(
                  "min-h-11 rounded-full border px-4.5 py-2 text-[0.9375rem] leading-snug font-medium transition-colors",
                  eventId === e.id ? "border-brand bg-brand text-on-brand" : "border-hair text-fg hover:border-edge",
                )}
              >
                {e.label[locale]}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-x-10 gap-y-11 xl:grid-cols-2">
          <Slider
            id="guests"
            label={t.guests}
            output={`${guests}${guests >= guestRange.max ? "+" : ""}`}
            range={{ min: guestRange.min, max: guestRange.max, step: guestRange.step }}
            value={guests}
            ends={[String(guestRange.min), `${guestRange.max}+`]}
            onChange={setGuests}
          />
          <Slider
            id="budget-range"
            label={t.budget}
            output={formatINR(budget)}
            range={{ min: budgetRange.min, max: budgetRange.max, step: budgetRange.step }}
            value={budget}
            ends={[formatINR(budgetRange.min), formatINR(budgetRange.max)]}
            onChange={setBudget}
          />
        </div>

        <fieldset>
          <legend className="t-h3 text-fg">{t.style}</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {estimatorTiers.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setTierId(tier.id)}
                aria-pressed={tierId === tier.id}
                className={cn(
                  "rounded-2xl border p-5 text-left transition-colors",
                  tierId === tier.id ? "border-brand bg-brand-soft" : "border-hair hover:border-edge",
                )}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="t-h3 text-fg">{tier.label[locale]}</span>
                  <Tick on={tierId === tier.id} round />
                </span>
                <span className="mt-2 block text-sm leading-normal text-fg-2">{tier.blurb[locale]}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="t-h3 text-fg">{t.addons}</legend>
          <div className="mt-3 grid gap-x-10 sm:grid-cols-2">
            {estimatorAddons.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => toggleAddon(a.id)}
                aria-pressed={addons.includes(a.id)}
                className="flex items-center gap-3 border-b border-hair py-3.5 text-left text-[0.9375rem] transition-colors hover:border-edge"
              >
                <Tick on={addons.includes(a.id)} />
                <span className="flex-1 leading-snug text-fg">{a.label[locale]}</span>
                <span className="text-sm text-fg-2 tabular-nums">+{formatINR(a.price)}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="estimate-place" className="t-h3 text-fg">
            {t.location}
          </label>
          <div className="relative mt-4 max-w-sm">
            <select
              id="estimate-place"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              className="min-h-12 w-full cursor-pointer appearance-none rounded-xl border border-edge bg-page px-4 pr-10 text-fg hover:border-fg"
            >
              {towns.map((town) => (
                <option key={town.id} value={town.id}>
                  {town.name[locale]}
                </option>
              ))}
              <option value="other">{t.otherPlace}</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-gold-ink" aria-hidden />
          </div>
          <p className="mt-2 text-sm text-fg-2">{t.travel}</p>
        </div>

        {/* Phones: keep the live estimate in view while choosing */}
        <div className="sticky bottom-19 z-10 -mx-2 flex items-center justify-between gap-3 rounded-2xl bg-band px-4 py-3 text-on-band shadow-lift md:bottom-6 lg:hidden">
          <span className="min-w-0">
            <span className="label block text-band-accent">{t.estimateShort}</span>
            <span className="block text-[0.9375rem] font-semibold whitespace-nowrap tabular-nums sm:text-base">{range}</span>
          </span>
          <button
            type="button"
            onClick={() => scrollToHash("#estimate-result")}
            className="label min-h-11 shrink-0 underline ml:text-[0.8125rem] decoration-band-accent underline-offset-4"
          >
            {t.details}
          </button>
        </div>
      </div>

      {/* Result */}
      <div
        id="estimate-result"
        className="scroll-mt-24 overflow-hidden rounded-3xl bg-band text-on-band [--focus:var(--band-accent)] lg:sticky lg:top-22"
      >
        <div aria-hidden className="kasavu text-band-accent" />
        <div className="p-7 sm:p-9">
          <p className="label text-band-accent">{t.yourEstimate}</p>
          <p className="mt-4 text-[2.1rem] leading-tight font-semibold sm:text-4xl" aria-live="polite">
            <span className="block">
              <AnimatedINR value={result.low} />
              {t.rangeLowSuffix && <span className="ml-3 text-base font-normal text-on-band-2">{t.rangeLowSuffix}</span>}
            </span>
            <span className="block">
              {t.rangeHighPrefix && <span className="mr-3 text-base font-normal text-on-band-2">{t.rangeHighPrefix}</span>}
              <AnimatedINR value={result.high} className="text-band-accent" />
              {t.rangeHighSuffix && <span className="ml-3 text-base font-normal text-on-band-2">{t.rangeHighSuffix}</span>}
            </span>
          </p>
          <p className="mt-4 text-[0.9375rem] leading-normal text-on-band">
            {over > 0 ? format(t.budgetOver, { amount: formatINR(over) }) : t.budgetFits}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-on-band-2/25 pt-5 text-[0.9375rem]">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-on-band-2">{k}</dt>
                <dd className="leading-snug font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <h3 className="label mt-6 border-t border-on-band-2/25 pt-5 text-band-accent">{t.breakdown}</h3>
          <dl className="mt-3 space-y-2 text-sm">
            {lines.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4">
                <dt className="leading-snug text-on-band-2">{k}</dt>
                <dd className="font-semibold tabular-nums">{formatINR(v)}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-7 grid gap-3">
            <SmartLink href={contactHref} prefetch={false} className={buttonClass({ variant: "band", size: "lg" })}>
              {t.getQuote} <ArrowRight className="size-4" aria-hidden />
            </SmartLink>
            <WhatsAppLink message={summary} className={buttonClass({ variant: "outline-band", size: "lg" })}>
              <WhatsAppIcon className="size-4" /> {dict.form.sendWhatsApp}
            </WhatsAppLink>
          </div>

          <p className="mt-6 flex gap-2 text-sm leading-normal text-on-band-2">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              {!siteConfig.confirmed.prices && <strong className="block font-semibold text-on-band">{t.trial}</strong>}
              {t.disclaimer}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
