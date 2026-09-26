"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn, telLink, whatsappLink } from "@/lib/utils";
import { getLenis } from "@/lib/lenis";
import { Logo } from "@/components/ui/logo";
import { SmartLink } from "@/components/ui/smart-link";
import { Magnetic } from "@/components/ui/motion";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { isActive, navItems } from "@/components/layout/nav-items";

export function Header() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 500 && y > prev + 4 && !open);
    if (y < prev - 4) setHidden(false);
  });

  function toggleMenu(next: boolean) {
    setOpen(next);
    const lenis = getLenis();
    if (next) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  }

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
      >
        <div
          className={cn(
            "mx-auto flex h-16 max-w-7xl items-center justify-between rounded-full px-4 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 sm:h-[4.5rem] sm:px-6",
            scrolled || open
              ? "glass shadow-[0_20px_60px_-25px_rgb(0_0_0/0.8)]"
              : "border border-transparent bg-transparent",
          )}
        >
          <SmartLink href="/#top" aria-label={`${siteConfig.name} — home`} className="shrink-0" onClick={() => toggleMenu(false)}>
            <Logo className="[&_svg]:size-9 sm:[&_svg]:size-10" />
          </SmartLink>

          <nav aria-label="Main" className="hidden lg:block" onMouseLeave={() => setHovered(null)}>
            <ul className="flex items-center gap-1">
              {navItems.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href} onMouseEnter={() => setHovered(item.href)}>
                    <SmartLink
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
                        active ? "text-gold-200" : "text-sand/80 hover:text-ivory",
                      )}
                    >
                      {hovered === item.href && (
                        <motion.span
                          layoutId="nav-hover"
                          className="absolute inset-0 -z-10 rounded-full bg-white/[0.06]"
                          transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        />
                      )}
                      {item.label}
                      {active && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-x-4 -bottom-0.5 h-px bg-linear-to-r from-transparent via-gold-300 to-transparent"
                        />
                      )}
                    </SmartLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={telLink()}
              className="hidden size-11 items-center justify-center rounded-full border border-white/10 text-sand transition-colors hover:border-gold-300/50 hover:text-gold-200 md:flex"
              aria-label={`Call ${siteConfig.phone}`}
            >
              <Phone className="size-4" />
            </a>
            <Magnetic className="hidden sm:inline-flex">
              <SmartLink href="/contact" className={buttonClass({ size: "sm", className: "px-5" })}>
                Book a consultation
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </SmartLink>
            </Magnetic>
            <button
              type="button"
              onClick={() => toggleMenu(!open)}
              className="flex size-11 items-center justify-center rounded-full border border-white/10 text-ivory lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={open ? "x" : "menu"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {open ? <X className="size-5" /> : <Menu className="size-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-45 flex flex-col bg-ink/95 px-6 pt-28 pb-10 backdrop-blur-2xl lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 2.75rem) 2.75rem)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 2.75rem) 2.75rem)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 2.75rem) 2.75rem)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile" className="flex-1">
              <ul className="flex flex-col gap-1">
                {navItems.map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 + i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <SmartLink
                      href={item.href}
                      onClick={() => toggleMenu(false)}
                      className={cn(
                        "flex items-baseline gap-4 py-2 font-display text-4xl font-medium",
                        isActive(pathname, item.href) ? "text-gradient-gold" : "text-ivory",
                      )}
                    >
                      <span className="font-sans text-xs text-stone">0{i + 1}</span>
                      {item.label}
                    </SmartLink>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="grid gap-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <a href={whatsappLink("Hello SRN Decorations! I'd like to plan an event.")} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: "whatsapp", size: "lg" })}>
                <WhatsAppIcon className="size-5" /> Chat on WhatsApp
              </a>
              <a href={telLink()} className={buttonClass({ variant: "outline", size: "lg" })}>
                <Phone className="size-4" /> {siteConfig.phone}
              </a>
              <p lang="ml" className="mt-3 text-center font-malayalam text-sm text-gold-300/80">
                {siteConfig.taglineMl}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
