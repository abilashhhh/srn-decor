"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, motion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight, Loader2, Plus, X } from "lucide-react";
import type { GalleryCategory, GalleryPhoto } from "@/data/gallery";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cn, unsplash } from "@/lib/utils";
import { getLenis } from "@/lib/lenis";

/** Local images start with "/", everything else is an Unsplash id. */
function src(id: string, width: number) {
  return id.startsWith("/") ? id : unsplash(id, width);
}

const noopSubscribe = () => () => {};

const shapeClass: Record<GalleryPhoto["shape"], string> = {
  tall: "row-span-2",
  wide: "col-span-2",
  square: "",
};

export function GalleryGrid({
  items,
  showFilters = true,
  className,
}: {
  items: GalleryPhoto[];
  showFilters?: boolean;
  className?: string;
}) {
  const { dict } = useI18n();
  const t = dict.gallery;
  const [filter, setFilter] = useState<GalleryCategory | "all">("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<GalleryCategory, number>();
    for (const item of items) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return [["all", items.length] as const, ...counts.entries()];
  }, [items]);

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  );

  return (
    <div className={className}>
      {showFilters && (
        <LayoutGroup id="gallery-filters">
          <div
            role="toolbar"
            aria-label={t.filterLabel}
            className="no-scrollbar -mx-5 mb-8 flex gap-7 overflow-x-auto border-b border-hair px-5 sm:mx-0 sm:flex-wrap sm:gap-x-9 sm:px-0"
          >
            {categories.map(([name, count]) => {
              const active = filter === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setFilter(name)}
                  aria-pressed={active}
                  className={cn(
                    "relative shrink-0 min-h-11 pb-3 text-base whitespace-nowrap transition-colors duration-300",
                    active ? "text-fg" : "text-fg-2 hover:text-fg",
                  )}
                >
                  {name === "all" ? t.all : t.categories[name]}
                  <sup className="ml-1 text-xs text-brand">{count}</sup>
                  {active && (
                    <motion.span
                      layoutId="gallery-filter"
                      className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      )}

      <motion.ul layout className="grid grid-flow-dense auto-rows-40 grid-cols-2 gap-2 sm:auto-rows-56 sm:gap-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visible.map((item, i) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className={cn("relative", shapeClass[item.shape])}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(i)}
                className="group relative block focus-visible:z-10 h-full w-full overflow-hidden rounded-2xl bg-tint"
                aria-label={format(t.openPhoto, { alt: item.alt })}
              >
                <Image
                  src={src(item.id, 1000)}
                  alt={item.alt}
                  fill
                  sizes={item.shape === "wide" ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.05]"
                />
                <span className="absolute inset-0 bg-linear-to-t from-[#0e1916]/90 via-[#0e1916]/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute inset-x-4 bottom-4 flex translate-y-2 items-end justify-between gap-3 text-left opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <span>
                    <span className="label block text-band-accent">{t.categories[item.category]}</span>
                    <span className="mt-1 line-clamp-2 block text-base text-on-band">{item.alt}</span>
                  </span>
                  <Plus className="size-4 shrink-0 text-on-band" aria-hidden />
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <Lightbox items={visible} index={openIndex} onChange={setOpenIndex} />
    </div>
  );
}

function Lightbox({
  items,
  index,
  onChange,
}: {
  items: GalleryPhoto[];
  index: number | null;
  onChange: (i: number | null) => void;
}) {
  const { dict } = useI18n();
  const t = dict.gallery;
  const [direction, setDirection] = useState(0);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;
  const item = index !== null ? items[index] : null;

  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      setDirection(delta);
      onChange((index + delta + items.length) % items.length);
    },
    [index, items.length, onChange],
  );

  // Open/close: lock page scroll and move focus into the dialog, then restore both.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    getLenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      getLenis()?.start();
      document.documentElement.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go, onChange]);

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -80 || info.velocity.x < -500) go(1);
    else if (info.offset.x > 80 || info.velocity.x > 500) go(-1);
  }

  if (!isClient) return null;

  const navButton =
    "absolute top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-on-band-2/50 text-on-band transition-colors hover:border-on-band hover:bg-band-2 sm:flex";

  // Portalled to <body> so no transformed ancestor can trap the fixed overlay.
  return createPortal(
    <AnimatePresence>
      {open && item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.viewer}
          className="fixed inset-0 z-90 flex flex-col bg-[#0e1916] text-on-band"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onChange(null)}
        >
          <div className="flex items-center justify-between px-5 py-4 text-base" onClick={(e) => e.stopPropagation()}>
            <span className="text-base tabular-nums">
              {String(index + 1).padStart(2, "0")} <span className="text-on-band/50">/ {String(items.length).padStart(2, "0")}</span>
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={() => onChange(null)}
              className="flex size-11 items-center justify-center rounded-full border border-on-band-2/50 transition-colors hover:border-on-band"
              aria-label={t.close}
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={item.id}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ x: d >= 0 ? "20%" : "-20%", opacity: 0 }),
                  center: { x: 0, opacity: 1 },
                  exit: (d: number) => ({ x: d >= 0 ? "-20%" : "20%", opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={onDragEnd}
                className="absolute inset-0 mx-4 cursor-grab active:cursor-grabbing sm:mx-24"
                onClick={(e) => e.stopPropagation()}
              >
                {loadedId !== item.id && (
                  <Loader2 className="absolute top-1/2 left-1/2 size-7 -translate-x-1/2 -translate-y-1/2 animate-spin text-band-accent" />
                )}
                <Image
                  src={src(item.id, 1800)}
                  alt={item.alt}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  draggable={false}
                  onLoad={() => setLoadedId(item.id)}
                />
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              className={cn(navButton, "left-5")}
              aria-label={t.previous}
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className={cn(navButton, "right-5")}
              aria-label={t.next}
            >
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div className="px-5 py-6 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="label text-band-accent">{t.categories[item.category]}</p>
            <p className="mt-2 text-base text-on-band-2">{item.alt}</p>
            <p className="mt-2 text-[0.9375rem] text-on-band-2 sm:hidden">{t.swipe}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
