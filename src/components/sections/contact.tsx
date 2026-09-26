import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { mailLink, telLink, whatsappLink } from "@/lib/utils";
import { EnquiryForm, type EnquiryDefaults } from "@/components/forms/enquiry-form";
import { Reveal } from "@/components/ui/motion";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

export function ContactSection({ defaults }: { defaults?: EnquiryDefaults }) {
  const { address } = siteConfig;
  const addressLine = [address.street, address.locality, `${address.region} ${address.postalCode}`]
    .filter(Boolean)
    .join(", ");

  const cards = [
    { icon: Phone, label: "Call us", value: siteConfig.phone, href: telLink() },
    {
      icon: WhatsAppIcon,
      label: "WhatsApp",
      value: "Chat instantly",
      href: whatsappLink("Hello SRN Decorations! I'd like to plan an event."),
      external: true,
    },
    { icon: Mail, label: "Email", value: siteConfig.email, href: mailLink() },
    { icon: Clock, label: siteConfig.hours.label, value: siteConfig.hours.time },
  ];

  return (
    <section id="contact" className="relative scroll-mt-24 py-20 sm:py-28">
      <div className="container-x grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <Reveal>
          <div className="rounded-[2rem] border border-white/10 bg-ink-2/80 p-6 sm:p-10">
            <h2 className="font-display text-4xl text-ivory sm:text-5xl">
              Tell us about your <span className="text-gradient-gold italic">celebration</span>
            </h2>
            <p className="mt-3 mb-10 text-sand/75">
              Fill in what you know — even a rough idea is perfect. We&apos;ll call you back with ideas, availability and a
              quote.
            </p>
            <EnquiryForm defaults={defaults} />
          </div>
        </Reveal>

        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {cards.map(({ icon: Icon, label, value, href, external }, i) => {
              const content = (
                <>
                  <span className="flex size-11 items-center justify-center rounded-xl border border-gold-400/30 text-gold-200 transition-colors group-hover:bg-gold-400/15">
                    <Icon className="size-5" />
                  </span>
                  <span className="mt-4 block text-xs tracking-[0.2em] text-stone uppercase">{label}</span>
                  <span className="mt-1 block font-medium break-words text-ivory">{value}</span>
                </>
              );
              const cls =
                "group block h-full rounded-[1.5rem] border border-white/10 bg-ink-2/80 p-6 transition-colors duration-300 hover:border-gold-400/40";
              return (
                <Reveal key={label} delay={i * 0.06}>
                  {href ? (
                    <a
                      href={href}
                      className={cls}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {content}
                    </a>
                  ) : (
                    <div className={cls}>{content}</div>
                  )}
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.2} className="flex-1">
            <div className="relative h-full min-h-[20rem] overflow-hidden rounded-[1.5rem] border border-white/10">
              <iframe
                title={`Map showing ${siteConfig.name} in ${address.locality}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(siteConfig.mapQuery)}&z=12&output=embed`}
                className="absolute inset-0 h-full w-full [filter:invert(92%)_hue-rotate(180deg)_saturate(0.6)_brightness(0.95)]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl glass p-4">
                <MapPin className="size-5 shrink-0 text-gold-300" aria-hidden />
                <span className="text-sm text-ivory">{addressLine}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
