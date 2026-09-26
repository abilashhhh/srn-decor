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
    <section className="py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
          eyebrow={t.eyebrow}
          title={t.title}
          highlight={t.highlight}
          description={format(t.description, { service: service.title })}
        />
        <div className="mt-14 grid gap-4 lg:grid-cols-3 lg:gap-0">
          {estimatorTiers.map((tier, i) => {
            const featured = tier.id === "premium";
            const price = Math.round((service.startingFrom * tier.multiplier) / 1000) * 1000;
            return (
              <Reveal key={tier.id} delay={i * 0.08} className="h-full">
                <article
                  className={cn(
                    "relative flex h-full flex-col border p-8 sm:p-10",
                    featured ? "z-10 border-ink bg-ink text-ivory lg:-my-4 lg:py-14" : "border-line bg-paper text-ink",
                    i === 0 && "lg:border-r-0",
                    i === 2 && "lg:border-l-0",
                  )}
                >
                  {featured && (
                    <span className="label absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gold px-3 py-1.5 text-ink">
                      {t.popular}
                    </span>
                  )}
                  <h3 className="font-display text-3xl ml:text-2xl">{tier.label[locale]}</h3>
                  <p className={cn("mt-1 text-sm", featured ? "text-sand" : "text-muted")}>{tier.blurb[locale]}</p>
                  <p className="mt-8 flex flex-wrap items-baseline gap-x-2">
                    {before && <span className={cn("text-sm", featured ? "text-stone" : "text-muted")}>{before}</span>}
                    <span className={cn("font-display text-[2.6rem] leading-none tabular-nums", featured ? "text-gold-soft" : "text-ink")}>
                      {formatINR(price)}
                    </span>
                    {after && <span className={cn("text-sm", featured ? "text-stone" : "text-muted")}>{after}</span>}
                  </p>
                  <div className={cn("my-8 h-px", featured ? "bg-ivory/15" : "bg-line")} />
                  {t.plus[i] && <p className={cn("mb-4 text-sm font-medium", featured ? "text-ivory" : "text-ink")}>{t.plus[i]}</p>}
                  <ul className="flex-1 space-y-3">
                    {tier.includes[locale].map((line) => (
                      <li key={line} className={cn("flex items-start gap-3 text-sm", featured ? "text-sand" : "text-ink/80")}>
                        <Check className={cn("mt-0.5 size-4 shrink-0", featured ? "text-gold-soft" : "text-gold")} strokeWidth={1.75} />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <SmartLink
                    href={`/contact?service=${service.slug}&package=${tier.id}`}
                    className={buttonClass({ variant: featured ? "light" : "outline", className: "mt-10 w-full" })}
                  >
                    {format(t.choose, { tier: tier.label[locale] })}
                  </SmartLink>
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className="mx-auto mt-10 max-w-xl text-center text-xs leading-relaxed text-muted">{t.note}</p>
      </div>
    </section>
  );
}
