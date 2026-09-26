"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowUp, Phone, Send } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/i18n/client";
import { telLink, whatsappLink } from "@/lib/utils";
import { getLenis, scrollToHash, setLenis } from "@/lib/lenis";
import { SmartLink } from "@/components/ui/smart-link";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

/** Buttery smooth scrolling (skipped automatically for reduced-motion users). */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, lerp: 0.11, wheelMultiplier: 0.95 });
    setLenis(lenis);
    return () => {
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // After client-side navigation: jump to the anchor, or to the top.
  // (Skipped on first load so the browser can restore scroll position.)
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const lenis = getLenis();
    lenis?.resize();
    const hash = window.location.hash;
    if (hash) {
      const id = window.setTimeout(() => scrollToHash(hash), 80);
      return () => window.clearTimeout(id);
    }
    lenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}

/** Hairline gold reading-progress line at the very top of the page. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-70 h-0.5 origin-left bg-gold" />
  );
}

/**
 * Quick contact: on phones, a slim bar with Call · WhatsApp · Enquire;
 * on larger screens, a WhatsApp button and back-to-top.
 */
export function FloatingActions() {
  const { dict } = useI18n();
  const { scrollY, scrollYProgress } = useScroll();
  const [showBar, setShowBar] = useState(false);
  const [showTop, setShowTop] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => {
    setShowBar(v > 480);
    setShowTop(v > 900);
  });

  return (
    <>
      {/* Phones */}
      <AnimatePresence>
        {showBar && (
          <motion.nav
            aria-label={dict.common.chatWithUs}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-ivory/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
          >
            <a href={telLink()} className="flex h-15 flex-col items-center justify-center gap-1 text-ink" aria-label={`${dict.common.call} ${siteConfig.phone}`}>
              <Phone className="size-4.5" aria-hidden />
              <span className="label ml:text-[0.72rem]">{dict.common.call}</span>
            </a>
            <a
              href={whatsappLink(dict.whatsapp.general)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-15 flex-col items-center justify-center gap-1 border-x border-line text-whatsapp"
            >
              <WhatsAppIcon className="size-4.5" />
              <span className="label ml:text-[0.72rem]">{dict.common.whatsapp}</span>
            </a>
            <SmartLink href="/contact" className="flex h-15 flex-col items-center justify-center gap-1 bg-ink text-ivory">
              <Send className="size-4.5" aria-hidden />
              <span className="label ml:text-[0.72rem]">{dict.common.enquire}</span>
            </SmartLink>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Tablets and desktops */}
      <div className="fixed right-6 bottom-6 z-30 hidden flex-col items-center gap-3 md:flex">
        <AnimatePresence>
          {showTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={() => scrollToHash("#top")}
              className="relative flex size-11 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:border-ink"
              aria-label={dict.common.backToTop}
            >
              <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90 text-gold" aria-hidden>
                <motion.circle cx="22" cy="22" r="21" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ pathLength: scrollYProgress }} />
              </svg>
              <ArrowUp className="size-4" />
            </motion.button>
          )}
        </AnimatePresence>
        <a
          href={whatsappLink(dict.whatsapp.general)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_12px_30px_-12px_rgb(27_24_21/0.5)] transition-transform duration-300 hover:-translate-y-0.5"
          aria-label={dict.common.chatOnWhatsApp}
        >
          <WhatsAppIcon className="size-6" />
        </a>
      </div>
    </>
  );
}
