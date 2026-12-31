import Image from "next/image";
import { Clock, Flower2, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { eventTypeOptions } from "@/data/services";
import { getI18n } from "@/i18n/server";
import { has, mailLink, photo, telLink } from "@/lib/utils";
import { EnquiryForm, type EnquiryDefaults } from "@/components/forms/enquiry-form";
import { buttonClass } from "@/components/ui/button";
import { LogoMark } from "@/components/ui/logo";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { CallLink, WhatsAppLink } from "@/components/ui/contact-links";

/** Left: a photograph with who we are and how to reach us. Right: the enquiry form. */
export async function ContactSection({ defaults }: { defaults?: EnquiryDefaults }) {
  const { locale, dict } = await getI18n();
  const t = dict.contact;
  const { address } = siteConfig;
  const addressLine = [address.street, address.locality, address.district, `${address.region} ${address.postalCode}`].filter(Boolean).join(", ");

  const rows: { icon: typeof Phone; label: string; value: string; href?: string; note?: string }[] = [
    ...(has.phone ? [{ icon: Phone, label: t.callUs, value: siteConfig.phone, href: telLink() }] : []),
    ...(has.email ? [{ icon: Mail, label: t.email, value: siteConfig.email, href: mailLink() }] : []),
    { icon: Flower2, label: t.work, value: siteConfig.work[locale].join(" · ") },
    { icon: MapPin, label: t.visit, value: addressLine, href: siteConfig.mapsUrl, note: t.directions },
    { icon: Clock, label: t.hours, value: `${siteConfig.hours.label[locale]}, ${siteConfig.hours.time[locale]}` },
  ];

  return (
    <section id="contact" className="scroll-mt-20 py-16 sm:py-24">
      <div className="container-x grid grid-cols-1 lg:grid-cols-[1fr_1.35fr]">
        <div className="relative isolate flex min-h-[34rem] flex-col justify-end overflow-hidden rounded-t-3xl bg-band p-7 text-on-band [--focus:var(--band-accent)] sm:p-10 lg:rounded-l-3xl lg:rounded-tr-none">
          <Image
            src={photo("/gallery/ganesha-roses.jpg", 1300)}
            alt=""
            fill
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="-z-20 object-cover object-[50%_30%]"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-[#0b1410]/95 via-[#0b1410]/75 to-[#0b1410]/5" />
          <LogoMark className="mb-6 size-28 sm:size-32" />
          <h2 className="t-h2">{t.introTitle}</h2>
          <p className="mt-4 max-w-md text-on-band/90">{t.introText}</p>
          <ul className="mt-7 space-y-4 text-[0.9375rem]">
            {rows.map(({ icon: Icon, label, value, href, note }) => (
              <li key={label} className="flex items-start gap-3.5">
                <Icon className="mt-1 size-4.5 shrink-0 text-band-accent" strokeWidth={1.6} aria-hidden />
                <span className="min-w-0">
                  <span className="sr-only">{label}: </span>
                  {href ? (
                    <a href={href} {...(note && { target: "_blank", rel: "noopener noreferrer" })} className="link-underline wrap-anywhere">
                      {value}
                      {note && <span className="block font-semibold text-band-accent">{note}</span>}
                    </a>
                  ) : (
                    value
                  )}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3 empty:hidden">
            <WhatsAppLink message={dict.whatsapp.plan} className={buttonClass({ variant: "band" })}>
              <WhatsAppIcon className="size-4" /> {dict.common.whatsapp}
            </WhatsAppLink>
            <CallLink className={buttonClass({ variant: "outline-band" })}>
              <Phone className="size-4" aria-hidden /> {dict.common.callNow}
            </CallLink>
          </div>
        </div>

        <div className="rounded-b-3xl bg-surface p-6 sm:p-10 lg:rounded-r-3xl lg:rounded-bl-none lg:p-12">
          <h2 className="t-h2 text-fg">
            {t.title} {t.highlight}
          </h2>
          <p className="mt-4 mb-9 max-w-lg text-fg-2">{t.intro}</p>
          <EnquiryForm defaults={defaults} eventTypes={eventTypeOptions(locale, dict.form.otherEvent)} />
        </div>
      </div>
    </section>
  );
}
