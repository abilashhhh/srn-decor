"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Phone, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { getLenis } from "@/lib/lenis";
import { Logo } from "@/components/ui/logo";
import { SmartLink } from "@/components/ui/smart-link";
import { ThemeToggle } from "@/components/ui/theme";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { CallLink, WhatsAppLink } from "@/components/ui/contact-links";
import { extraItems, isActive, navItems } from "@/components/layout/nav-items";

const ease = [0.16, 1, 0.3, 1] as const;

function lockScroll(locked: boolean) {
  const lenis = getLenis();
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/**
 * Transparent over the photograph (or green band) that opens every page,
 * then a solid bar with a soft blur once the page scrolls.
 */
export function Header() {
  const { dict } = useI18n();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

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

  const solid = scrolled && !open;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,color] duration-500",
          solid
            ? "border-hair bg-page/92 text-fg backdrop-blur-md"
            : "border-transparent text-on-band [--focus:var(--band-accent)]",
        )}
      >
        <div
          className={cn(
            "container-x flex items-center justify-between gap-4 transition-[height] duration-500 xl:grid xl:grid-cols-[1fr_auto_1fr] ml:max-[1399px]:flex",
            solid ? "h-16 lg:h-18" : "h-18 lg:h-24",
          )}
        >
          <SmartLink href="/#top" aria-label={dict.common.homeLabel} className="min-w-0 justify-self-start" onClick={() => toggleMenu(false)}>
            <Logo
              tone={solid ? "dark" : "light"}
              tagline={dict.common.logoTagline}
              className={cn("min-w-0 gap-2 sm:gap-3 [&_img]:size-10 sm:[&_img]:size-12 [&_img]:transition-[width,height] [&_img]:duration-500", solid ? "lg:[&_img]:size-14" : "lg:[&_img]:size-16")}
            />
          </SmartLink>

          <nav aria-label={dict.common.mainNav} className="hidden xl:block ml:max-[1399px]:hidden">
            <ul className="flex items-center gap-8 ml:gap-6">
              {navItems.map((item) => (
                <li key={item.href}>
                  <SmartLink
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="link-underline py-1.5 text-[0.9375rem] font-medium whitespace-nowrap ml:text-sm"
                  >
                    {dict.nav[item.key]}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-0.5 justify-self-end sm:gap-2">
            <LanguageSwitch className="px-1 max-[379px]:hidden sm:px-2 [&_svg]:hidden" />
            <ThemeToggle />
            <SmartLink
              href="/contact"
              className={buttonClass({ variant: solid ? "primary" : "band", size: "sm", className: "hidden md:inline-flex" })}
            >
              {dict.common.enquireNow}
            </SmartLink>
            <button
              type="button"
              onClick={() => toggleMenu(!open)}
              className="-mr-2 flex size-11 items-center justify-center rounded-full xl:hidden ml:max-[1399px]:flex"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? dict.common.closeMenu : dict.common.openMenu}
            >
              {open ? (
                <X className="size-6" strokeWidth={1.5} />
              ) : (
                <span aria-hidden className="flex w-6 flex-col items-end gap-1.75">
                  <span className="h-px w-6 bg-current" />
                  <span className="h-px w-6 bg-current" />
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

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
      data-lenis-prevent
      className="fixed inset-0 z-40 flex flex-col overflow-x-hidden overflow-y-auto bg-band pt-24 pb-8 text-on-band [--focus:var(--band-accent)] xl:hidden ml:max-[1399px]:flex"
      initial={{ opacity: 0, x: "12%" }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: "12%" }}
      transition={{ duration: 0.45, ease }}
    >
      <div aria-hidden className="pookalam pointer-events-none absolute -right-44 -bottom-44 size-[30rem] text-band-accent opacity-15" />
      <nav aria-label={dict.common.mobileNav} className="container-x relative flex-1">
        <ul>
          {navItems.map((item, i) => (
            <motion.li
              key={item.href}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.08 + i * 0.04, ease }}
            >
              <SmartLink
                href={item.href}
                onClick={onClose}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="block py-2 font-display text-[1.75rem] leading-tight sm:text-[2.35rem] font-medium aria-[current=page]:text-band-accent ml:text-[1.2rem] sm:ml:text-[1.5rem] ml:leading-relaxed"
              >
                {dict.nav[item.key]}
              </SmartLink>
            </motion.li>
          ))}
        </ul>
        <ul className="mt-6 space-y-1 border-t border-on-band/20 pt-5 empty:hidden">
          {extraItems.map((item) => (
            <li key={item.href}>
              <SmartLink href={item.href} onClick={onClose} className="block py-2 text-on-band-2 hover:text-on-band">
                {dict.nav[item.key]}
              </SmartLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-x relative mt-8 grid gap-3">
        <LanguageSwitch variant="full" tone="light" className="mb-3 justify-self-start" />
        <SmartLink href="/contact" onClick={onClose} className={buttonClass({ variant: "band", size: "lg" })}>
          {dict.common.enquireNow}
        </SmartLink>
        <WhatsAppLink message={dict.whatsapp.plan} className={buttonClass({ variant: "outline-band", size: "lg" })}>
          <WhatsAppIcon className="size-4" /> {dict.common.chatOnWhatsApp}
        </WhatsAppLink>
        <CallLink className={buttonClass({ variant: "outline-band", size: "lg" })}>
          <Phone className="size-4" /> {siteConfig.phone}
        </CallLink>
      </div>
    </motion.div>
  );
}
