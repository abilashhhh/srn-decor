import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getI18n } from "@/i18n/server";
import { telLink, unsplash, whatsappLink } from "@/lib/utils";
import { Parallax, Reveal, WordReveal } from "@/components/ui/motion";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

export async function CTA() {
  const { locale, dict } = await getI18n();
  const t = dict.cta;

  return (
    <section className="py-16 sm:py-24">
      <div className="container-x">
        <div className="relative isolate overflow-hidden px-6 py-24 text-center text-ivory sm:px-12 sm:py-32 [--accent:var(--color-gold-soft)]">
          <Parallax offset={50} className="absolute -inset-y-16 inset-x-0 -z-20">
            <Image
              src={unsplash("1744804298431-57953e4eaba0", 2000)}
              alt=""
              fill
              sizes="(min-width: 1344px) 78rem, 100vw"
              className="object-cover"
            />
          </Parallax>
          <div aria-hidden className="absolute inset-0 -z-10 bg-ink/72" />
          <div aria-hidden className="absolute inset-4 -z-10 border border-ivory/20 sm:inset-6" />

          {locale === "en" && (
            <Reveal>
              <p lang="ml" className="font-display text-lg text-gold-soft sm:text-xl">
                {siteConfig.taglineMl}
              </p>
            </Reveal>
          )}
          <h2 className="t-h2 mx-auto mt-5 max-w-4xl text-balance">
            <WordReveal text={t.title} />{" "}
            <WordReveal text={t.highlight} delay={t.title.split(" ").length * 0.05} wordClassName="accent" />
          </h2>
          <Reveal delay={0.15}>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-sand sm:text-lg ml:leading-loose">{t.description}</p>
          </Reveal>

          <Reveal delay={0.25} className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <SmartLink href="/contact" className={buttonClass({ variant: "light", size: "lg" })}>
              {dict.common.bookFreeConsultation} <ArrowRight className="size-4" />
            </SmartLink>
            <a
              href={whatsappLink(dict.whatsapp.plan)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ variant: "whatsapp", size: "lg" })}
            >
              <WhatsAppIcon className="size-4" /> {dict.common.whatsapp}
            </a>
            <a href={telLink()} className={buttonClass({ variant: "outline-light", size: "lg" })}>
              <Phone className="size-4" /> {dict.common.callNow}
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
