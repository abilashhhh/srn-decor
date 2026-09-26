import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { services } from "@/data/services";
import { mailLink, telLink, whatsappLink } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { SmartLink } from "@/components/ui/smart-link";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from "@/components/ui/brand-icons";
import { navItems } from "@/components/layout/nav-items";

const socialLinks = [
  { href: siteConfig.socials.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: siteConfig.socials.facebook, label: "Facebook", Icon: FacebookIcon },
  { href: siteConfig.socials.youtube, label: "YouTube", Icon: YouTubeIcon },
  { href: whatsappLink(), label: "WhatsApp", Icon: WhatsAppIcon },
].filter((s) => s.href);

export function Footer() {
  const year = new Date().getFullYear();
  const { address } = siteConfig;

  return (
    <footer className="relative mt-8 overflow-hidden border-t border-white/5 bg-ink-2">
      <div className="kasavu opacity-70" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl"
      />

      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Logo />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-sand/75">{siteConfig.description}</p>
          <p lang="ml" className="mt-5 font-malayalam text-base text-gold-300/90">
            {siteConfig.taglineMl}
          </p>
          <div className="mt-6 flex gap-2">
            {socialLinks.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-11 items-center justify-center rounded-full border border-white/10 text-sand transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-300/60 hover:text-gold-200"
              >
                <Icon className="size-[18px]" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold tracking-[0.3em] text-gold-300 uppercase">Explore</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {navItems.map((item) => (
              <li key={item.href}>
                <SmartLink href={item.href} className="text-sand/75 transition-colors hover:text-gold-200">
                  {item.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-semibold tracking-[0.3em] text-gold-300 uppercase">Services</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <SmartLink href={`/services/${s.slug}`} className="text-sand/75 transition-colors hover:text-gold-200">
                  {s.title}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-semibold tracking-[0.3em] text-gold-300 uppercase">Get in touch</h3>
          <ul className="mt-5 space-y-4 text-sm text-sand/80">
            <li>
              <a href={telLink()} className="flex items-start gap-3 transition-colors hover:text-gold-200">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
                {siteConfig.phone}
              </a>
            </li>
            <li>
              <a href={mailLink()} className="flex items-start gap-3 break-all transition-colors hover:text-gold-200">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
                {siteConfig.email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
              <address className="not-italic">
                {[address.street, address.locality, `${address.region} ${address.postalCode}`]
                  .filter(Boolean)
                  .join(", ")}
              </address>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
              <span>
                {siteConfig.hours.label}
                <br />
                {siteConfig.hours.time}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative overflow-hidden">
        <p
          aria-hidden
          className="pointer-events-none text-center font-display text-[11vw] leading-[0.9] font-semibold whitespace-nowrap text-white/[0.025] select-none"
        >
          SRN Decorations
        </p>
      </div>

      <div className="border-t border-white/5">
        <div className="container-x flex flex-col items-center gap-x-6 gap-y-2 py-6 pb-24 text-xs text-stone sm:flex-row sm:pb-6">
          <p>
            © {year} {siteConfig.legalName}. All rights reserved.
          </p>
          <p>Crafted with care in Palakkad, Kerala.</p>
        </div>
      </div>
    </footer>
  );
}
