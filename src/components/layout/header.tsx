"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight, Phone, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { stripLocale } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cn, telLink, whatsappLink } from "@/lib/utils";
import { getLenis } from "@/lib/lenis";
import { Logo } from "@/components/ui/logo";
import { SmartLink } from "@/components/ui/smart-link";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { isActive, navItems } from "@/components/layout/nav-items";

const ease = [0.16, 1, 0.3, 1] as const;

function lockScroll(locked: boolean) {
  const lenis = getLenis();
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

export function Header() {
  const { dict } = useI18n();
  const pathname = usePathname();
  const isHome = stripLocale(pathname) === "/";
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    if (y > 480 && y > prev + 4 && !open) setHidden(true);
    else if (y < prev - 4) setHidden(false);
  });

  function toggleMenu(next: boolean) {
    setOpen(next);
    lockScroll(next);
  }

  // Close the menu with Escape, and never leave the page locked behind it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      lockScroll(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => () => lockScroll(false), []);

  // Transparent over the home page's photo; ivory everywhere else.
  const overHero = isHome && !scrolled && !open;

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: hidden ? "-100%" : 0 }}
        transition={{ duration: 0.6, ease }}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div
          className={cn(
            "border-b transition-[background-color,border-color] duration-500",
            overHero ? "border-ivory/15 bg-transparent" : "border-line bg-ivory/92 backdrop-blur-md",
          )}
        >
          <div className="container-x flex h-16 items-center justify-between gap-4 lg:h-20">
            <SmartLink
              href="/#top"
              aria-label={dict.common.homeLabel}
              className="min-w-0"
              onClick={() => toggleMenu(false)}
            >
              <Logo
                tone={overHero ? "light" : "dark"}
                tagline={dict.common.logoTagline}
                className="min-w-0 [&_svg]:size-8 sm:[&_svg]:size-9 lg:[&_svg]:size-10"
              />
            </SmartLink>

            <nav aria-label={dict.common.mainNav} className="hidden xl:block">
              <ul className="flex items-center gap-8">
                {navItems.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <SmartLink
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "link-underline py-1 text-[0.8rem] font-medium tracking-[0.12em] uppercase transition-colors ml:text-[0.95rem] ml:tracking-normal ml:normal-case",
                          overHero ? "text-ivory/85 hover:text-ivory" : "text-ink/75 hover:text-ink",
                          active && (overHero ? "text-ivory" : "text-ink"),
                        )}
                      >
                        {dict.nav[item.key]}
                      </SmartLink>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex shrink-0 items-center gap-1 sm:gap-3">
              <LanguageSwitch tone={overHero ? "light" : "dark"} className="px-1 sm:px-2 [&_svg]:hidden sm:[&_svg]:block" />
              <SmartLink
                href="/contact"
                className={buttonClass({
                  variant: overHero ? "light" : "primary",
                  size: "sm",
                  className: "hidden md:inline-flex",
                })}
              >
                {dict.common.bookConsultation}
                <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </SmartLink>
              <button
                type="button"
                onClick={() => toggleMenu(!open)}
                className={cn(
                  "-mr-2 flex size-11 items-center justify-center xl:hidden",
                  overHero ? "text-ivory" : "text-ink",
                )}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? dict.common.closeMenu : dict.common.openMenu}
              >
                {open ? (
                  <X className="size-5" />
                ) : (
                  <span aria-hidden className="flex w-6 flex-col items-end gap-1.75">
                    <span className="h-px w-6 bg-current" />
                    <span className="h-px w-4 bg-current" />
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && <MobileMenu pathname={pathname} onClose={() => toggleMenu(false)} />}
      </AnimatePresence>
    </>
  );
}

function MobileMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const { dict } = useI18n();

  return (
    <motion.div
      id="mobile-menu"
      className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ivory pt-24 pb-8 xl:hidden"
      initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
    >
      <nav aria-label={dict.common.mobileNav} className="container-x flex-1">
        <ul className="border-t border-line">
          {navItems.map((item, i) => (
            <motion.li
              key={item.href}
              className="border-b border-line"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease }}
            >
              <SmartLink
                href={item.href}
                onClick={onClose}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="flex items-baseline gap-5 py-4 font-display text-[2rem] leading-tight text-ink aria-[current=page]:text-gold-deep ml:text-2xl ml:leading-normal"
              >
                <span className="font-sans text-[0.7rem] tracking-[0.2em] text-muted">0{i + 1}</span>
                {dict.nav[item.key]}
              </SmartLink>
            </motion.li>
          ))}
        </ul>
      </nav>

      <motion.div
        className="container-x mt-10 grid gap-3"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.6, ease }}
      >
        <LanguageSwitch variant="full" className="mb-4 justify-self-start" />
        <a
          href={whatsappLink(dict.whatsapp.plan)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass({ variant: "whatsapp", size: "lg" })}
        >
          <WhatsAppIcon className="size-4" /> {dict.common.chatOnWhatsApp}
        </a>
        <a href={telLink()} className={buttonClass({ variant: "outline", size: "lg" })}>
          <Phone className="size-4" /> {siteConfig.phone}
        </a>
        <p lang="ml" className="mt-4 text-center font-display text-lg text-gold-deep">
          {siteConfig.taglineMl}
        </p>
      </motion.div>
    </motion.div>
  );
}
