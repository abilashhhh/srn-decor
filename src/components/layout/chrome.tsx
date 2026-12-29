"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUp, Calculator, Phone, Send } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useI18n } from "@/i18n/client";
import { cn, has } from "@/lib/utils";
import { getLenis, scrollToHash, setLenis } from "@/lib/lenis";
import { SmartLink } from "@/components/ui/smart-link";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { CallLink, WhatsAppLink } from "@/components/ui/contact-links";

const tab = "flex h-16 flex-col items-center justify-center gap-1.5 text-fg";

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

/**
 * Quick contact: on phones, a slim bar with Call · WhatsApp · Enquire;
 * on larger screens, a WhatsApp button and back-to-top.
 */
export function FloatingActions() {
  const { dict } = useI18n();
  const { scrollY } = useScroll();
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
            className="fixed inset-x-0 bottom-0 z-30 grid auto-cols-fr grid-flow-col border-t border-hair bg-page/95 pb-[env(safe-area-inset-bottom)] text-[0.8125rem] font-semibold backdrop-blur-md md:hidden"
          >
            <CallLink label={`${dict.common.call} ${siteConfig.phone}`} className={tab}>
              <Phone className="size-5" strokeWidth={1.6} aria-hidden />
              <span className="leading-none">{dict.common.call}</span>
            </CallLink>
            <WhatsAppLink message={dict.whatsapp.general} className={cn(tab, "text-whatsapp")}>
              <WhatsAppIcon className="size-5" />
              <span className="leading-none">{dict.common.whatsapp}</span>
            </WhatsAppLink>
            {!has.phone && !has.whatsapp && (
              <SmartLink href="/packages#estimate" className={tab}>
                <Calculator className="size-5" strokeWidth={1.6} aria-hidden />
                <span className="leading-none">{dict.nav.estimate}</span>
              </SmartLink>
            )}
            <SmartLink href="/contact" className={cn(tab, "bg-brand text-on-brand")}>
              <Send className="size-5" strokeWidth={1.6} aria-hidden />
              <span className="leading-none">{dict.common.enquire}</span>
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
              className="relative flex size-12 items-center justify-center rounded-full border border-hair bg-surface text-fg transition-colors hover:border-edge"
              aria-label={dict.common.backToTop}
            >
              <ArrowUp className="size-4" />
            </motion.button>
          )}
        </AnimatePresence>
        <WhatsAppLink
          message={dict.whatsapp.general}
          label={dict.common.chatOnWhatsApp}
          className="flex size-14 items-center justify-center rounded-full bg-[#1a7044] text-white shadow-lift transition-colors hover:bg-[#145a36]"
        >
          <WhatsAppIcon className="size-6" />
        </WhatsAppLink>
      </div>
    </>
  );
}
