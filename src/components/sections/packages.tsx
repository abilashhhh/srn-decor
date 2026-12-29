import { Check } from "lucide-react";
import { estimatorTiers } from "@/data/estimator";
import type { Service } from "@/data/services";
import { format } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { cn, formatINR } from "@/lib/utils";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";

/** Classic / Premium / Royal for one service, priced from its starting price. */
export async function Packages({ service }: { service: Service }) {
  const { locale, dict } = await getI18n();
  const t = dict.packages;
  // "From {price}" / "{price} മുതൽ": keep each language's word order around the big figure.
  const [before, after] = dict.services.from.split("{price}").map((s) => s.trim());

  return (
    <section className="bg-tint py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
         
          title={t.title}
          highlight={t.highlight}
          description={format(t.description, { service: service.title })}
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {estimatorTiers.map((tier, i) => {
            const featured = tier.id === "premium";
            const price = Math.round((service.startingFrom * tier.multiplier) / 1000) * 1000;
            return (
              <Reveal key={tier.id} delay={i * 0.08} className="h-full">
                <article
                  className={cn(
                    "flex h-full flex-col rounded-3xl border p-7 sm:p-8",
                    featured ? "border-band bg-band text-on-band [--focus:var(--band-accent)]" : "border-hair bg-surface text-fg",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="t-h3">{tier.label[locale]}</h3>
                    {featured && <span className="label rounded-full bg-band-2 px-3 py-1 text-on-band">{t.popular}</span>}
                  </div>
                  <p className={cn("mt-1 text-base", featured ? "text-on-band-2" : "text-fg-2")}>{tier.blurb[locale]}</p>
                  <p className="mt-8 flex flex-wrap items-baseline gap-x-2">
                    {before && <span className={cn("text-base", featured ? "text-on-band-2" : "text-fg-2")}>{before}</span>}
                    <span className={cn("text-4xl leading-none font-medium tabular-nums", featured ? "text-band-accent" : "text-fg")}>
                      {formatINR(price)}
                    </span>
                    {after && <span className={cn("text-base", featured ? "text-on-band-2" : "text-fg-2")}>{after}</span>}
                  </p>
                  <div className={cn("my-8 h-px", featured ? "bg-on-band-2/25" : "bg-hair")} />
                  {t.plus[i] && <p className={cn("mb-4 text-base font-medium", featured ? "text-on-band" : "text-fg")}>{t.plus[i]}</p>}
                  <ul className="flex-1 space-y-3">
                    {tier.includes[locale].map((line) => (
                      <li key={line} className={cn("flex items-start gap-3 text-base", featured ? "text-on-band-2" : "text-fg")}>
                        <Check className={cn("mt-1 size-4.5 shrink-0", featured ? "text-band-accent" : "text-brand")} strokeWidth={1.75} />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <SmartLink
                    href={`/contact?service=${service.slug}&package=${tier.id}`}
                    className={buttonClass({ variant: featured ? "band" : "outline", className: "mt-10 w-full" })}
                  >
                    {format(t.choose, { tier: tier.label[locale] })}
                  </SmartLink>
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-8 max-w-2xl text-[0.9375rem] text-fg-2">{t.note}</p>
      </div>
    </section>
  );
}
