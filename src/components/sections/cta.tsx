import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getI18n } from "@/i18n/server";
import { photo } from "@/lib/utils";
import { Reveal } from "@/components/ui/motion";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { CallLink, WhatsAppLink } from "@/components/ui/contact-links";

/** Closing invitation over a full-width photograph. */
export async function CTA() {
  const { dict } = await getI18n();
  const t = dict.cta;

  return (
    <section className="relative isolate flex min-h-[34rem] items-center overflow-hidden bg-band text-on-band [--focus:var(--band-accent)] lg:min-h-[40rem]">
      <Image
        src={photo("1756190564669-215843660e93", 2200)}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover object-[50%_58%] lg:object-[50%_50%]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[#0b1410]/72 lg:bg-transparent lg:bg-linear-to-r lg:from-[#0b1410]/95 lg:via-[#0b1410]/70 lg:to-[#0b1410]/5" />
      <div className="container-x py-20">
        <Reveal className="max-w-xl">
          <h2 className="t-h1">
            {t.title} {t.highlight}
          </h2>
          <p className="mt-5 text-lg text-on-band/90 ml:text-base">{t.description}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <SmartLink href="/contact" className={buttonClass({ variant: "band", size: "lg" })}>
              {dict.common.bookFreeConsultation} <ArrowRight className="size-4.5" aria-hidden />
            </SmartLink>
            <WhatsAppLink message={dict.whatsapp.plan} className={buttonClass({ variant: "outline-band", size: "lg" })}>
              <WhatsAppIcon className="size-5" /> {dict.common.chatOnWhatsApp}
            </WhatsAppLink>
          </div>
          <CallLink className="link-underline mt-6 inline-flex items-center gap-2 py-1">
            <Phone className="size-4" aria-hidden /> {dict.common.call} {siteConfig.phone}
          </CallLink>
        </Reveal>
      </div>
    </section>
  );
}
