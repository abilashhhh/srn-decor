import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getServices } from "@/data/services";
import { getI18n } from "@/i18n/server";
import { mailLink, telLink, whatsappLink } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { SmartLink } from "@/components/ui/smart-link";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from "@/components/ui/brand-icons";
import { navItems } from "@/components/layout/nav-items";

const socialLinks = [
  { href: siteConfig.socials.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: siteConfig.socials.facebook, label: "Facebook", Icon: FacebookIcon },
  { href: siteConfig.socials.youtube, label: "YouTube", Icon: YouTubeIcon },
  { href: whatsappLink(), label: "WhatsApp", Icon: WhatsAppIcon },
].filter((s) => s.href);

export async function Footer() {
  const { locale, dict } = await getI18n();
  const year = new Date().getFullYear();
  const { address } = siteConfig;
  const heading = "label text-gold-soft";
  const link = "link-underline text-sand transition-colors hover:text-ivory";

  return (
    <footer className="relative overflow-hidden bg-ink text-sand">
      <div className="kasavu text-gold/70" aria-hidden />

      <div className="container-x grid gap-12 pt-16 pb-12 sm:grid-cols-2 lg:grid-cols-12 lg:pt-20">
        <div className="sm:col-span-2 lg:col-span-4">
          <Logo tone="light" tagline={dict.common.logoTagline} />
          <p className="mt-7 max-w-sm text-sm leading-relaxed text-sand/80 ml:leading-loose">{dict.meta.description}</p>
          <p lang="ml" className="mt-6 font-display text-lg text-gold-soft">
            {siteConfig.taglineMl}
          </p>
          <div className="mt-7 flex gap-2">
            {socialLinks.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-10 items-center justify-center rounded-full border border-ivory/15 text-sand transition-colors duration-300 hover:border-gold-soft hover:text-gold-soft"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className={heading}>{dict.footer.explore}</h2>
          <ul className="mt-6 space-y-3 text-sm">
            {navItems.map((item) => (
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
          <ul className="mt-6 space-y-3 text-sm">
            {getServices(locale).map((s) => (
              <li key={s.slug}>
                <SmartLink href={`/services/${s.slug}`} className={link}>
                  {s.title}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <h2 className={heading}>{dict.footer.contact}</h2>
          <ul className="mt-6 space-y-4 text-sm">
            <li>
              <a href={telLink()} className="flex items-start gap-3 transition-colors hover:text-ivory">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-soft" aria-hidden />
                {siteConfig.phone}
              </a>
            </li>
            <li>
              <a href={mailLink()} className="flex items-start gap-3 break-all transition-colors hover:text-ivory">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-soft" aria-hidden />
                {siteConfig.email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold-soft" aria-hidden />
              <address className="not-italic">
                {[address.street, address.locality, `${address.region} ${address.postalCode}`]
                  .filter(Boolean)
                  .join(", ")}
              </address>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-gold-soft" aria-hidden />
              <span>
                {siteConfig.hours.label[locale]}
                <br />
                {siteConfig.hours.time[locale]}
              </span>
            </li>
          </ul>
          <LanguageSwitch variant="full" tone="light" className="mt-8" />
        </div>
      </div>

      <div aria-hidden className="pointer-events-none overflow-hidden select-none">
        <p className="mb-[-0.18em] text-center font-display text-[15.5vw] leading-none whitespace-nowrap text-ivory/4.5">
          SRN Decorations
        </p>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col items-center gap-x-6 gap-y-2 py-6 pb-24 text-xs text-stone sm:flex-row sm:justify-between md:pb-6">
          <p>
            © {year} {siteConfig.legalName}. {dict.footer.rights}
          </p>
          <p>{dict.footer.crafted}</p>
        </div>
      </div>
    </footer>
  );
}
