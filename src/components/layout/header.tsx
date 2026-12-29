"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Phone, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/i18n/client";
import { cn, telLink, whatsappLink } from "@/lib/utils";
import { getLenis } from "@/lib/lenis";
import { Logo } from "@/components/ui/logo";
import { SmartLink } from "@/components/ui/smart-link";
import { ThemeToggle } from "@/components/ui/theme";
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

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden ? "-100%" : 0 }}
        transition={{ duration: 0.4, ease }}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div
          className={cn(
            "border-b bg-page transition-colors duration-300",
            scrolled || open ? "border-hair" : "border-transparent",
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
                tagline={dict.common.logoTagline}
                className="min-w-0 [&_svg]:size-8 sm:[&_svg]:size-9 lg:[&_svg]:size-10"
              />
            </SmartLink>

            <nav aria-label={dict.common.mainNav} className="hidden xl:block">
              <ul className="flex items-center gap-7 ml:gap-6">
                {navItems.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <SmartLink
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "link-underline py-1.5 text-base whitespace-nowrap transition-colors ml:text-[0.95rem]",
                          active ? "text-fg" : "text-fg-2 hover:text-fg",
                        )}
                      >
                        {dict.nav[item.key]}
                      </SmartLink>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
              <LanguageSwitch className="px-1 max-[379px]:hidden sm:px-2 [&_svg]:hidden sm:[&_svg]:block" />
              <ThemeToggle />
              <SmartLink
                href="/contact"
                className={buttonClass({ size: "sm", className: "hidden md:inline-flex" })}
              >
                {dict.common.bookConsultation}
              </SmartLink>
              <button
                type="button"
                onClick={() => toggleMenu(!open)}
                className="-mr-2 flex size-11 items-center justify-center rounded-full text-fg xl:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? dict.common.closeMenu : dict.common.openMenu}
              >
                {open ? (
                  <X className="size-5" />
                ) : (
                  <span aria-hidden className="flex w-6 flex-col items-end gap-1.75">
                    <span className="h-0.5 w-6 rounded-full bg-current" />
                    <span className="h-0.5 w-4 rounded-full bg-current" />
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
      className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-page pt-20 pb-8 xl:hidden"
      initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.4, ease }}
    >
      <nav aria-label={dict.common.mobileNav} className="container-x flex-1">
        <ul>
          {navItems.map((item) => (
            <li
              key={item.href}
              className="border-b border-hair"
            >
              <SmartLink
                href={item.href}
                onClick={onClose}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="block py-3.5 font-display text-[1.7rem] leading-tight text-fg aria-[current=page]:text-brand ml:text-[1.35rem] ml:leading-normal"
              >
                {dict.nav[item.key]}
              </SmartLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-x mt-8 grid gap-3">
        <LanguageSwitch variant="full" className="mb-4 justify-self-start" />
        <a
          href={whatsappLink(dict.whatsapp.plan)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass({ size: "lg" })}
        >
          <WhatsAppIcon className="size-4" /> {dict.common.chatOnWhatsApp}
        </a>
        <a href={telLink()} className={buttonClass({ variant: "outline", size: "lg" })}>
          <Phone className="size-4" /> {siteConfig.phone}
        </a>
        <p lang="ml" className="mt-4 text-center font-display text-lg text-brand">
          {siteConfig.taglineMl}
        </p>
      </div>
    </motion.div>
  );
}
