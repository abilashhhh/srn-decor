import { getFaqs } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { whatsappLink } from "@/lib/utils";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { FaqList } from "@/components/sections/faq-list";

export async function FAQ() {
  const { locale, dict } = await getI18n();
  const t = dict.faq;

  return (
    <section id="faq" className="scroll-mt-24 py-24 sm:py-32">
      <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading align="left" eyebrow={t.eyebrow} title={t.title} highlight={t.highlight} description={t.description} />
          <Reveal delay={0.2}>
            <a
              href={whatsappLink(dict.whatsapp.question)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ variant: "outline", className: "mt-10" })}
            >
              <WhatsAppIcon className="size-4 text-whatsapp group-hover/btn:text-ivory" /> {t.ask}
            </a>
          </Reveal>
        </div>
        <FaqList items={getFaqs(locale)} />
      </div>
    </section>
  );
}
