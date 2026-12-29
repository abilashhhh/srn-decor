import { Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { estimatorTiers } from "@/data/estimator";
import type { Service } from "@/data/services";
import { format } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { cn, formatINR } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";

/** Each package has its own character: plain, gold-edged, and deep green. */
const looks = {
  classic: {
    card: "bg-surface text-fg lg:my-8",
    soft: "text-fg-2",
    accent: "text-gold-ink",
    rule: "bg-hair",
    button: "outline",
  },
  premium: {
    card: "border-2 border-gold bg-surface text-fg shadow-lift lg:z-10",
    soft: "text-fg-2",
    accent: "text-gold-ink",
    rule: "bg-gold/60",
    button: "primary",
  },
  royal: {
    card: "bg-[linear-gradient(160deg,#1f4a3d,#0f2a22_70%)] text-on-band [--focus:var(--band-accent)] lg:my-8",
    soft: "text-[#c3ccc0]",
    accent: "text-band-accent",
    rule: "bg-band-accent/50",
    button: "band",
  },
} as const;

/** Classic / Premium / Royal. With a service, each links to an enquiry for it. */
export async function Packages({ service, heading = true }: { service?: Service; heading?: boolean }) {
  if (!siteConfig.show.packages) return null;
  const { locale, dict } = await getI18n();
  const t = dict.packages;
  const showPrice = siteConfig.confirmed.prices && service;

  return (
    <section id="packages" className="scroll-mt-20 py-20 sm:py-28">
      <div className="container-x">
        {heading && <SectionHeading align="center" title={t.title} highlight={t.highlight} description={t.description} />}
        <div className={cn("grid gap-5 lg:grid-cols-3 lg:gap-0", heading && "mt-12")}>
          {estimatorTiers.map((tier, i) => {
            const look = looks[tier.id];
            const price = service && Math.round((service.startingFrom * tier.multiplier) / 1000) * 1000;
            return (
              <article
                key={tier.id}
                className={cn(
                  "relative isolate flex flex-col overflow-hidden rounded-3xl p-7 sm:p-9",
                  i === 0 && "lg:rounded-r-none",
                  i === 2 && "lg:rounded-l-none",
                  look.card,
                )}
              >
                {tier.id === "royal" && (
                  <div aria-hidden className="pookalam absolute -top-24 -right-24 -z-10 size-72 text-band-accent opacity-30" />
                )}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-[2.4rem] leading-none font-semibold ml:text-[1.6rem] ml:leading-normal">{tier.label[locale]}</h3>
                  {tier.id === "premium" && (
                    <span className="label rounded-full bg-gold px-3.5 py-1 text-[#1c1a12]">{t.popular}</span>
                  )}
                </div>
                <p className={cn("mt-2", look.soft)}>{tier.blurb[locale]}</p>

                <p className="mt-7 font-display text-[1.7rem] leading-tight font-semibold ml:text-xl">
                  {showPrice ? format(dict.services.from, { price: formatINR(price!) }) : t.contactPricing}
                </p>
                <p className={cn("mt-1 text-sm", look.soft)}>{t.priceHint}</p>

                <div aria-hidden className={cn("my-7 h-px", look.rule)} />
                {t.plus[i] && <p className="mb-4 font-semibold">{t.plus[i]}</p>}
                <ul className="flex-1 space-y-2.5">
                  {tier.includes[locale].map((line) => (
                    <li key={line} className="flex items-start gap-3 text-[0.9375rem]">
                      <Check className={cn("mt-1 size-4.5 shrink-0", look.accent)} strokeWidth={1.75} aria-hidden />
                      {line}
                    </li>
                  ))}
                </ul>
                <SmartLink
                  href={`/contact?${service ? `service=${service.slug}&` : ""}package=${tier.id}`}
                  aria-label={format(t.choose, { tier: tier.label[locale] })}
                  className={buttonClass({ variant: look.button, size: "lg", className: "mt-9 w-full" })}
                >
                  {dict.common.enquireNow}
                </SmartLink>
              </article>
            );
          })}
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-[0.9375rem] text-fg-2">{t.note}</p>
      </div>
    </section>
  );
}
