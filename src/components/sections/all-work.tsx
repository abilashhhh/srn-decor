import { ArrowRight } from "lucide-react";
import { getI18n } from "@/i18n/server";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";

/** Everything we take on, set large and running on like a sentence. No prices: visitors share a range instead. */
export async function AllWork() {
  const { dict } = await getI18n();
  const t = dict.allWork;

  return (
    <section className="bg-tint py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading title={t.title} highlight={t.highlight} description={t.description} />
        <Reveal>
          <ul className="mt-10 flex flex-wrap items-baseline gap-y-1 font-display text-2xl leading-snug text-fg sm:mt-12 sm:gap-y-2 sm:text-4xl ml:text-xl ml:leading-relaxed sm:ml:text-[1.75rem]">
            {t.list.map((item, i) => (
              <li key={item} className="flex items-baseline">
                {item}
                {i < t.list.length - 1 && <span aria-hidden className="mx-3 size-1.5 self-center rounded-full bg-gold sm:mx-5" />}
              </li>
            ))}
          </ul>
        </Reveal>
        <div className="mt-10 flex flex-col items-start gap-6 border-t border-edge/40 pt-8 sm:mt-14 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
          <p className="max-w-2xl text-fg-2">{t.budget}</p>
          <SmartLink href="/contact" className={buttonClass({ size: "lg", className: "shrink-0" })}>
            {t.cta} <ArrowRight className="size-4.5" aria-hidden />
          </SmartLink>
        </div>
      </div>
    </section>
  );
}
