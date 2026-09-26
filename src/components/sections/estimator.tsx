"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { motion, useSpring, useTransform } from "motion/react";
import { ArrowRight, Check, Info, Sparkles } from "lucide-react";
import {
  estimate,
  estimatorAddons,
  estimatorEvents,
  estimatorTiers,
  guestRange,
  type EstimatorAddonId,
  type EstimatorTierId,
} from "@/data/estimator";
import { cn, formatINR, whatsappLink } from "@/lib/utils";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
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

export function Estimator() {
  const [eventId, setEventId] = useState(estimatorEvents[0].id);
  const [tierId, setTierId] = useState<EstimatorTierId>("premium");
  const [guests, setGuests] = useState(guestRange.default);
  const [addons, setAddons] = useState<EstimatorAddonId[]>(["entrance", "lighting"]);

  const result = useMemo(() => estimate({ eventId, tierId, guests, addons }), [eventId, tierId, guests, addons]);
  const selectedAddons = estimatorAddons.filter((a) => addons.includes(a.id));
  const fill = ((guests - guestRange.min) / (guestRange.max - guestRange.min)) * 100;

  const summary = [
    `Hello SRN Decorations! I used the budget estimator on your website.`,
    ``,
    `Event: ${result.event.label}`,
    `Guests: ~${guests}`,
    `Style: ${result.tier.label}`,
    selectedAddons.length ? `Add-ons: ${selectedAddons.map((a) => a.label).join(", ")}` : `Add-ons: none`,
    `Estimate: ${formatINR(result.low)} – ${formatINR(result.high)}`,
    ``,
    `Could you share an exact quote?`,
  ].join("\n");

  const contactHref = `/contact?${new URLSearchParams({
    service: result.event.service,
    guests: String(guests),
    estimate: `${formatINR(result.low)} – ${formatINR(result.high)}`,
    style: result.tier.label,
  }).toString()}`;

  function toggleAddon(id: EstimatorAddonId) {
    setAddons((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  }

  const label = "text-xs font-semibold tracking-[0.25em] text-gold-300 uppercase";

  return (
    <section id="estimate" className="relative scroll-mt-24 py-24 sm:py-32">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(195_149_56/0.08),transparent_70%)]" />
      <div className="container-x">
        <SectionHeading
          eyebrow="Budget estimator"
          title="Plan your budget in"
          highlight="under a minute."
          description="Pick your event, guests and style. You'll get an instant, indicative estimate — then we'll tailor an exact quote for you."
        />

        <div className="mt-16 grid gap-8 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_27rem]">
          {/* Controls */}
          <Reveal className="space-y-10 rounded-[2rem] border border-white/10 bg-ink-2/80 p-6 sm:p-10">
            <fieldset>
              <legend className={label}>1 · Type of event</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {estimatorEvents.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setEventId(e.id)}
                    aria-pressed={eventId === e.id}
                    className={cn(
                      "relative rounded-full border px-4 py-2.5 text-sm font-medium transition-colors duration-300",
                      eventId === e.id
                        ? "border-transparent text-ink"
                        : "border-white/10 text-sand hover:border-gold-400/50 hover:text-ivory",
                    )}
                  >
                    {eventId === e.id && (
                      <motion.span
                        layoutId="estimator-event"
                        className="absolute inset-0 rounded-full bg-gradient-gold"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative">{e.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <div className="flex items-end justify-between gap-4">
                <label htmlFor="guests" className={label}>
                  2 · Number of guests
                </label>
                <span className="font-display text-3xl text-ivory tabular-nums">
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
                className="range-gold mt-5 w-full"
                style={{ "--fill": `${fill}%` } as CSSProperties}
              />
              <div className="mt-2 flex justify-between text-xs text-stone">
                <span>{guestRange.min}</span>
                <span>{guestRange.max}+</span>
              </div>
            </div>

            <fieldset>
              <legend className={label}>3 · Décor style</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {estimatorTiers.map((t) => {
                  const active = tierId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTierId(t.id)}
                      aria-pressed={active}
                      className={cn(
                        "relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300",
                        active
                          ? "border-gold-300/70 bg-gold-400/10 shadow-[0_0_40px_-10px_rgb(220_178_92/0.5)]"
                          : "border-white/10 hover:border-white/25",
                      )}
                    >
                      <span className="flex items-center justify-between">
                        <span className="font-display text-2xl text-ivory">{t.label}</span>
                        <span
                          className={cn(
                            "flex size-5 items-center justify-center rounded-full border transition-colors",
                            active ? "border-gold-300 bg-gold-300 text-ink" : "border-white/20",
                          )}
                        >
                          {active && <Check className="size-3" strokeWidth={3} />}
                        </span>
                      </span>
                      <span className="mt-2 block text-xs leading-relaxed text-sand/70">{t.blurb}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className={label}>4 · Add-ons</legend>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {estimatorAddons.map((a) => {
                  const active = addons.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAddon(a.id)}
                      aria-pressed={active}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-all duration-300",
                        active
                          ? "border-gold-400/60 bg-gold-400/10 text-ivory"
                          : "border-white/10 text-sand/80 hover:border-white/25",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                          active ? "border-gold-300 bg-gold-300 text-ink" : "border-white/20",
                        )}
                      >
                        {active && <Check className="size-3" strokeWidth={3} />}
                      </span>
                      <span className="flex-1 leading-tight">{a.label}</span>
                      <span className="text-xs text-stone tabular-nums">+{formatINR(a.price)}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </Reveal>

          {/* Result */}
          <Reveal delay={0.1} className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative overflow-hidden rounded-[2rem] border border-gold-400/30 bg-linear-to-b from-ink-3 to-ink-2 p-7 shadow-[0_40px_120px_-40px_rgb(220_178_92/0.35)] sm:p-9">
              <div aria-hidden className="absolute -top-24 -right-24 size-60 rounded-full bg-gold-400/20 blur-3xl" />
              <div aria-hidden className="absolute -bottom-24 -left-24 size-60 rounded-full bg-marigold/10 blur-3xl" />

              <p className="relative flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-gold-300 uppercase">
                <Sparkles className="size-4" /> Your estimate
              </p>
              <p className="relative mt-5 font-display text-[2.75rem] leading-[1.05] text-ivory sm:text-5xl" aria-live="polite">
                <AnimatedINR value={result.low} className="block text-gradient-gold" />
                <span className="block">
                  <span className="mr-3 font-sans text-base text-stone">to</span>
                  <AnimatedINR value={result.high} className="text-gradient-gold" />
                </span>
              </p>

              <dl className="relative mt-8 space-y-3 border-t border-white/10 pt-6 text-sm">
                {[
                  ["Event", result.event.label],
                  ["Guests", `~${guests}`],
                  ["Style", `${result.tier.label} (×${result.tier.multiplier})`],
                  ["Add-ons", selectedAddons.length ? `${selectedAddons.length} selected` : "None"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4">
                    <dt className="text-stone">{k}</dt>
                    <dd className="text-right font-medium text-ivory">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="relative mt-8 grid gap-3">
                <a
                  href={whatsappLink(summary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ variant: "whatsapp", size: "lg" })}
                >
                  <WhatsAppIcon className="size-5" /> Get exact quote
                </a>
                <SmartLink href={contactHref} className={buttonClass({ variant: "outline", size: "lg" })}>
                  Book a consultation <ArrowRight className="size-4" />
                </SmartLink>
              </div>

              <p className="relative mt-6 flex gap-2 text-xs leading-relaxed text-stone">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                Indicative range only. Final pricing depends on venue, flowers in season and design details — confirmed
                in a free consultation.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
