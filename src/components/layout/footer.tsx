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
  const heading = "font-medium text-on-band";
  const link = "link-underline inline-block py-1 transition-colors hover:text-on-band";
  const icon = "mt-1 size-4.5 shrink-0 text-band-accent";

  return (
    <footer className="bg-band text-on-band-2 [--focus:var(--band-accent)]">
      <div className="container-x">
        <div className="grid gap-x-10 gap-y-12 border-t border-on-band-2/20 pt-14 pb-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <Logo tone="light" tagline={dict.common.logoTagline} />
            <p lang="ml" className="mt-6 max-w-sm font-display text-xl leading-relaxed text-on-band">
              {siteConfig.taglineMl}
            </p>
            <LanguageSwitch variant="full" tone="light" className="mt-6" />
            <div className="mt-6 flex gap-2">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-11 items-center justify-center rounded-full border border-on-band-2/40 text-on-band transition-colors hover:bg-band-2"
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className={heading}>{dict.footer.explore}</h2>
            <ul className="mt-4 space-y-1">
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
            <ul className="mt-4 space-y-1">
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
            <ul className="mt-5 space-y-4">
              <li>
                <a href={telLink()} className="flex items-start gap-3 transition-colors hover:text-on-band">
                  <Phone className={icon} aria-hidden />
                  {siteConfig.phone}
                </a>
              </li>
              <li>
                <a href={mailLink()} className="flex items-start gap-3 break-all transition-colors hover:text-on-band">
                  <Mail className={icon} aria-hidden />
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className={icon} aria-hidden />
                <address className="not-italic">
                  {[address.street, address.locality, `${address.region} ${address.postalCode}`]
                    .filter(Boolean)
                    .join(", ")}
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
          </div>
        </div>

        <div className="flex flex-col gap-x-6 gap-y-1 border-t border-on-band-2/20 py-6 pb-24 text-[0.9375rem] sm:flex-row sm:justify-between md:pb-6 md:pr-20">
          <p>
            © {year} {siteConfig.legalName}. {dict.footer.rights}
          </p>
          <p>{dict.footer.crafted}</p>
        </div>
      </div>
    </footer>
  );
}
