"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import type { Faq } from "@/data/content";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/motion";

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="border-t border-line">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <Reveal key={f.q} delay={i * 0.04} y={12} className="border-b border-line">
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                id={`faq-q-${i}`}
                className="group flex w-full items-start gap-5 py-6 text-left sm:gap-8 sm:py-7"
              >
                <span className="pt-1.5 font-display text-base text-gold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-display text-[1.45rem] leading-snug text-ink transition-colors duration-300 group-hover:text-gold-deep sm:text-[1.7rem] ml:text-lg ml:leading-relaxed ml:font-medium">
                  {f.q}
                </span>
                <span
                  className={cn(
                    "mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                    isOpen ? "rotate-45 border-ink bg-ink text-ivory" : "border-line-strong text-ink",
                  )}
                >
                  <Plus className="size-4" aria-hidden />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pr-10 pb-7 pl-10 leading-relaxed text-muted sm:pl-14 ml:leading-loose">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </Reveal>
        );
      })}
    </div>
  );
}
