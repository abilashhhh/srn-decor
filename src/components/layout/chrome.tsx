"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "motion/react";
import { ArrowUp, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn, telLink, whatsappLink } from "@/lib/utils";
import { getLenis, scrollToHash, setLenis } from "@/lib/lenis";
import { LogoMark } from "@/components/ui/logo";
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

/** Thin gold reading-progress line at the very top of the page. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-70 h-[2px] origin-left bg-linear-to-r from-gold-600 via-gold-200 to-marigold"
    />
  );
}

/** Soft gold ring that trails the mouse and grows over interactive elements. */
export function CursorGlow() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const scale = useMotionValue(1);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 });
  const sScale = useSpring(scale, { stiffness: 300, damping: 25 });
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const onOver = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("a, button, [data-cursor], input, select, textarea, label");
      const label = el?.dataset.cursor ?? "";
      scale.set(label ? 3.2 : el ? 1.8 : 1);
      if (labelRef.current) labelRef.current.textContent = label;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
    };
  }, [x, y, scale]);

  return (
    <motion.div
      aria-hidden
      style={{ x: sx, y: sy, scale: sScale }}
      className="pointer-events-none fixed top-0 left-0 z-80 hidden size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold-300/70 bg-gold-300/5 mix-blend-screen backdrop-blur-[1px] pointer-fine:flex"
    >
      <span ref={labelRef} className="text-[5px] font-bold tracking-widest text-gold-100 uppercase" />
    </motion.div>
  );
}

/** WhatsApp, call and back-to-top buttons. */
export function FloatingActions() {
  const { scrollY, scrollYProgress } = useScroll();
  const [showTop, setShowTop] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setShowTop(v > 700));

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.6, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 10 }}
            onClick={() => scrollToHash("#top")}
            className="relative flex size-12 items-center justify-center rounded-full glass text-gold-200"
            aria-label="Back to top"
          >
            <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden>
              <motion.circle
                cx="24"
                cy="24"
                r="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ pathLength: scrollYProgress }}
              />
            </svg>
            <ArrowUp className="size-4" />
          </motion.button>
        )}
      </AnimatePresence>

      <a
        href={telLink()}
        className="flex size-12 items-center justify-center rounded-full glass text-gold-200 md:hidden"
        aria-label={`Call ${siteConfig.phone}`}
      >
        <Phone className="size-5" />
      </a>

      <a
        href={whatsappLink("Hello SRN Decorations! I'd like to know more about your event services.")}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex h-14 items-center gap-2 rounded-full bg-[#25D366] pr-5 pl-4 text-[#062e16] shadow-[0_12px_40px_-10px_rgb(37_211_102/0.8)] transition-transform hover:-translate-y-0.5"
        aria-label="Chat with us on WhatsApp"
      >
        <span aria-hidden className="absolute inset-0 animate-halo rounded-full bg-[#25D366]" />
        <WhatsAppIcon className="relative size-6" />
        <span className="relative hidden text-sm font-bold sm:inline">Chat with us</span>
      </a>
    </div>
  );
}

/**
 * Brief branded intro on the first page load of a session.
 * A CSS fallback (`.preloader`) hides it even if JavaScript fails.
 */
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem("srn-intro") === "1";
      sessionStorage.setItem("srn-intro", "1");
    } catch {
      // Storage can be unavailable (private mode); just show the intro.
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hide = () => {
      node.style.visibility = "hidden";
      node.style.pointerEvents = "none";
    };

    if (seen || reduce) {
      const controls = animate(node, { opacity: 0 }, { duration: 0.25, onComplete: hide });
      return () => controls.stop();
    }
    const controls = animate(
      node,
      { clipPath: ["inset(0% 0% 0% 0%)", "inset(0% 0% 100% 0%)"] },
      { duration: 0.9, delay: 1.5, ease: [0.76, 0, 0.24, 1], onComplete: hide },
    );
    return () => controls.stop();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="preloader fixed inset-0 z-100 flex flex-col items-center justify-center bg-ink"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8, filter: "blur(8px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        <span className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-gold-400/30" />
        <LogoMark className="size-24" />
      </motion.div>
      <div className="mt-6 overflow-hidden">
        <motion.p
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          transition={{ delay: 0.35, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-3xl tracking-wide text-ivory"
        >
          SRN <span className="text-gradient-gold">Decorations</span>
        </motion.p>
      </div>
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.3, duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
        className={cn("mt-5 h-px w-40 origin-left bg-linear-to-r from-transparent via-gold-300 to-transparent")}
      />
    </div>
  );
}
