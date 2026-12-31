import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getServices } from "@/data/services";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";

const chip =
  "inline-flex min-h-11 items-center rounded-full border border-gold/60 bg-surface px-5 py-2 text-fg transition-colors hover:border-brand hover:bg-brand hover:text-on-brand";

/** Every kind of work we take on, with one loose sample range and no prices. */
export async function AllWork() {
  const { locale, dict } = await getI18n();
  const t = dict.allWork;

  return (
    <section id="all-work" className="scroll-mt-16 bg-tint py-20 sm:py-28">
      <div className="container-x grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-20">
        <SectionHeading title={t.title} highlight={t.highlight} description={t.description} />
        <Reveal delay={0.1}>
          <ul className="flex flex-wrap gap-2.5">
            {getServices(locale).map((s) => (
              <li key={s.slug}>
                <SmartLink href={`/services/${s.slug}`} className={chip}>
                  {s.title}
                </SmartLink>
              </li>
            ))}
            {/* Panthal work has its own page above; generators are only listed with the contact details. */}
            {[...siteConfig.work[locale].slice(0, 2), ...t.more].map((label) => (
              <li key={label}>
                <SmartLink href="/contact" className={chip}>
                  {label}
                </SmartLink>
              </li>
            ))}
          </ul>
          <p className="mt-8 font-semibold text-fg">{t.range}</p>
          <p className="mt-1 text-[0.9375rem] text-fg-2">{t.rangeNote}</p>
          <SmartLink href="/contact" className={buttonClass({ size: "lg", className: "mt-7" })}>
            {t.cta} <ArrowRight className="size-4.5" aria-hidden />
          </SmartLink>
        </Reveal>
      </div>
    </section>
  );
}
