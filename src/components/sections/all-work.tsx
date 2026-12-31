import { ArrowRight } from "lucide-react";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";

/** We take on every kind of work: one loose sample range, no prices. */
export async function AllWork() {
  const { dict } = await getI18n();
  const t = dict.allWork;

  return (
    <section id="all-work" className="scroll-mt-16 bg-tint py-14 sm:py-24">
      <div className="container-x flex flex-col items-center text-center">
        <SectionHeading align="center" title={t.title} highlight={t.highlight} />
        <p className="mt-3 text-fg-2">{t.range}</p>
        <SmartLink href="/contact" className={buttonClass({ size: "lg", className: "mt-6" })}>
          {t.cta} <ArrowRight className="size-4.5" aria-hidden />
        </SmartLink>
      </div>
    </section>
  );
}
