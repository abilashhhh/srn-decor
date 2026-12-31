import Image from "next/image";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getServices } from "@/data/services";
import { getI18n } from "@/i18n/server";
import { has, mailLink, telLink, whatsappLink } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { SmartLink } from "@/components/ui/smart-link";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { buttonClass } from "@/components/ui/button";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from "@/components/ui/brand-icons";
import { WhatsAppLink } from "@/components/ui/contact-links";
import { extraItems, navItems } from "@/components/layout/nav-items";

const socialLinks = [
  { href: siteConfig.socials.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: siteConfig.socials.facebook, label: "Facebook", Icon: FacebookIcon },
  { href: siteConfig.socials.youtube, label: "YouTube", Icon: YouTubeIcon },
  { href: has.whatsapp ? whatsappLink() : "", label: "WhatsApp", Icon: WhatsAppIcon },
].filter((s) => s.href);

export async function Footer() {
  const { locale, dict } = await getI18n();
  const year = new Date().getFullYear();
  const heading = "font-display text-lg font-semibold text-on-band sm:text-xl ml:text-[0.9375rem] sm:ml:text-base";
  const link = "link-underline inline-block py-1 transition-colors hover:text-on-band";
  const icon = "mt-1 size-4.5 shrink-0 text-band-accent";

  return (
    <footer className="relative overflow-hidden bg-band text-sm text-on-band-2 sm:text-[0.9375rem] [--focus:var(--band-accent)]">
      <div aria-hidden className="kasavu text-band-accent" />
      <div aria-hidden className="pookalam pointer-events-none absolute -bottom-72 -left-56 size-[42rem] text-band-accent opacity-[0.09]" />
      <div className="container-x relative">
        <div className="grid gap-x-10 grid-cols-2 gap-y-9 pt-12 pb-10 sm:gap-y-12 sm:pt-16 sm:pb-14 lg:grid-cols-12 lg:pt-20">
          <div className="col-span-2 lg:col-span-4">
            <Logo tone="light" tagline={dict.common.logoTagline} className="[&_img]:size-20 sm:[&_img]:size-24" />
            <p className="mt-5 max-w-xs text-on-band">{siteConfig.work[locale].join(" · ")}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <SmartLink href="/contact" className={buttonClass({ variant: "band", size: "sm" })}>
                {dict.common.enquireNow}
              </SmartLink>
              <WhatsAppLink message={dict.whatsapp.general} className={buttonClass({ variant: "outline-band", size: "sm" })}>
                <WhatsAppIcon className="size-4" /> {dict.common.whatsapp}
              </WhatsAppLink>
            </div>
            {socialLinks.length > 0 && (
              <div className="mt-6 flex gap-2">
                {socialLinks.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-11 items-center justify-center rounded-full border border-on-band-2/40 text-on-band transition-colors hover:border-band-accent hover:text-band-accent"
                  >
                    <Icon className="size-5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <h2 className={heading}>{dict.footer.explore}</h2>
            <ul className="mt-4 space-y-0.5">
              {[...navItems, ...extraItems].map((item) => (
                <li key={item.href}>
                  <SmartLink href={item.href} className={link}>
                    {dict.nav[item.key]}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className={heading}>{dict.footer.services}</h2>
            <ul className="mt-4 space-y-0.5">
              {getServices(locale).map((s) => (
                <li key={s.slug}>
                  <SmartLink href={`/services/${s.slug}`} className={link}>
                    {s.title}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-3">
            <h2 className={heading}>{dict.footer.contact}</h2>
            <ul className="mt-5 space-y-4">
              {has.phone && (
                <li>
                  <a href={telLink()} className="flex items-start gap-3 transition-colors hover:text-on-band">
                    <Phone className={icon} aria-hidden />
                    {siteConfig.phone}
                  </a>
                </li>
              )}
              {has.email && (
                <li>
                  <a href={mailLink()} className="flex items-start gap-3 break-all transition-colors hover:text-on-band">
                    <Mail className={icon} aria-hidden />
                    {siteConfig.email}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-3">
                <MapPin className={icon} aria-hidden />
                <address className="not-italic">
                  {siteConfig.addressLine[locale]}
                  <a href={siteConfig.mapsUrl} target="_blank" rel="noopener noreferrer" className="block py-1 text-band-accent underline underline-offset-4">
                    {dict.contact.directions}
                  </a>
                </address>
              </li>
              <li className="flex items-start gap-3">
                <Clock className={icon} aria-hidden />
                <span>
                  {siteConfig.hours.label[locale]}
                  <br />
                  {siteConfig.hours.time[locale]}
                </span>
              </li>
            </ul>
            <LanguageSwitch variant="full" tone="light" className="mt-7" />
          </div>
        </div>

        <div className="flex flex-col gap-x-6 gap-y-1 border-t border-on-band-2/20 py-6 pb-24 text-sm sm:flex-row sm:items-center sm:justify-between md:pr-16 md:pb-6">
          <p>
            © {year} {siteConfig.legalName}
          </p>
          <a
            href={siteConfig.developer.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2.5 self-start transition-colors hover:text-on-band sm:self-auto"
          >
            {dict.footer.developedBy}
            <Image src="/brand/risingbough.svg" alt={siteConfig.developer.name} width={108} height={24} unoptimized className="h-6 w-auto" />
          </a>
        </div>
      </div>
    </footer>
  );
}
