import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { eventTypeOptions } from "@/data/services";
import { format } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { mailLink, telLink, whatsappLink } from "@/lib/utils";
import { EnquiryForm, type EnquiryDefaults } from "@/components/forms/enquiry-form";
import { Reveal } from "@/components/ui/motion";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

export async function ContactSection({ defaults }: { defaults?: EnquiryDefaults }) {
  const { locale, dict } = await getI18n();
  const t = dict.contact;
  const { address } = siteConfig;
  const addressLine = [address.street, address.locality, `${address.region} ${address.postalCode}`]
    .filter(Boolean)
    .join(", ");

  const rows = [
    { icon: Phone, label: t.callUs, value: siteConfig.phone, href: telLink() },
    { icon: WhatsAppIcon, label: dict.common.whatsapp, value: t.whatsappValue, href: whatsappLink(dict.whatsapp.plan), external: true },
    { icon: Mail, label: t.email, value: siteConfig.email, href: mailLink() },
    { icon: Clock, label: siteConfig.hours.label[locale], value: siteConfig.hours.time[locale] },
  ];

  return (
    <section id="contact" className="scroll-mt-24 py-20 sm:py-28">
      <div className="container-x grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
        <Reveal>
          <div className="rounded-3xl border border-hair bg-surface p-6 sm:p-10">
            <h2 className="t-h2 text-balance text-fg">
              {t.title} {t.highlight}
            </h2>
            <p className="mt-4 mb-10 max-w-lg text-fg-2">{t.intro}</p>
            <EnquiryForm defaults={defaults} eventTypes={eventTypeOptions(locale, dict.form.otherEvent)} />
          </div>
        </Reveal>

        <div className="flex flex-col gap-8">
          <Reveal delay={0.1}>
            <ul className="border-t border-hair">
              {rows.map(({ icon: Icon, label, value, href, external }) => {
                const content = (
                  <>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-hair text-brand transition-colors group-hover:border-edge">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="label block text-fg-2">{label}</span>
                      <span className="mt-1 block font-medium wrap-break-word text-fg">{value}</span>
                    </span>
                    {href && <ArrowUpRight className="size-4 shrink-0 text-fg-2 transition-colors group-hover:text-fg" aria-hidden />}
                  </>
                );
                const cls = "group flex items-center gap-4 border-b border-hair py-5";
                return (
                  <li key={label}>
                    {href ? (
                      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {content}
                      </a>
                    ) : (
                      <div className={cls}>{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal delay={0.2} className="flex-1">
            <div className="relative h-full min-h-80 overflow-hidden rounded-3xl border border-hair bg-tint">
              <iframe
                title={format(t.mapTitle, { name: siteConfig.name, place: address.locality })}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(siteConfig.mapQuery)}&z=12&output=embed&hl=${locale}`}
                className="absolute inset-0 h-full w-full dark:filter-[invert(0.9)_hue-rotate(180deg)]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.mapQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl border border-hair bg-surface p-4 transition-colors hover:border-edge"
              >
                <MapPin className="size-4 shrink-0 text-brand" aria-hidden />
                <span className="flex-1 text-base text-fg">{addressLine}</span>
                <span className="label shrink-0 text-brand">{t.directions}</span>
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
