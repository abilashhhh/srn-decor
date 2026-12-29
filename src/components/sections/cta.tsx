import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getI18n } from "@/i18n/server";
import { telLink, unsplash, whatsappLink } from "@/lib/utils";
import { Reveal } from "@/components/ui/motion";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

/** Closing invitation. It runs straight into the green footer below it. */
export async function CTA() {
  const { dict } = await getI18n();
  const t = dict.cta;

  return (
    <section className="-mb-px scallop-t bg-band pt-20 pb-16 text-on-band [--focus:var(--band-accent)] sm:pt-28 sm:pb-20">
      <div className="container-x grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <Reveal>
          <h2 className="t-h1">
            {t.title} {t.highlight}
          </h2>
          <p className="mt-5 max-w-xl text-lg text-on-band-2 ml:text-base">{t.description}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <SmartLink href="/contact" className={buttonClass({ variant: "band", size: "lg" })}>
              {dict.common.bookFreeConsultation} <ArrowRight className="size-4.5" aria-hidden />
            </SmartLink>
            <a
              href={whatsappLink(dict.whatsapp.plan)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ variant: "outline-band", size: "lg" })}
            >
              <WhatsAppIcon className="size-5" /> {dict.common.chatOnWhatsApp}
            </a>
          </div>
          <a href={telLink()} className="link-underline mt-6 inline-flex items-center gap-2 py-1 text-on-band-2 hover:text-on-band">
            <Phone className="size-4" aria-hidden /> {dict.common.call} {siteConfig.phone}
          </a>
        </Reveal>
        <Reveal className="relative aspect-3/2 overflow-hidden rounded-3xl bg-band-2">
          <Image
            src={unsplash("1744804298431-57953e4eaba0", 1200)}
            alt=""
            fill
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="object-cover"
          />
        </Reveal>
      </div>
    </section>
  );
}
