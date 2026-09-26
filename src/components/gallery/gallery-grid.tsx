"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, motion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, Loader2, X } from "lucide-react";
import type { GalleryItem } from "@/data/gallery";
import { cn, unsplash } from "@/lib/utils";
import { getLenis } from "@/lib/lenis";

/** Local images start with "/", everything else is an Unsplash id. */
function src(id: string, width: number) {
  return id.startsWith("/") ? id : unsplash(id, width);
}

const noopSubscribe = () => () => {};

const shapeClass: Record<GalleryItem["shape"], string> = {
  tall: "row-span-2",
  wide: "col-span-2",
  square: "",
};

export function GalleryGrid({
  items,
  showFilters = true,
  className,
}: {
  items: GalleryItem[];
  showFilters?: boolean;
  className?: string;
}) {
  const [filter, setFilter] = useState<string>("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return [["All", items.length] as const, ...counts.entries()];
  }, [items]);

  const visible = useMemo(
    () => (filter === "All" ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  );

  return (
    <div className={className}>
      {showFilters && (
        <LayoutGroup id="gallery-filters">
          <div role="toolbar" aria-label="Filter gallery" className="mb-10 flex flex-wrap justify-center gap-2">
            {categories.map(([name, count]) => {
              const active = filter === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setFilter(name)}
                  aria-pressed={active}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
                    active ? "text-ink" : "text-sand/80 hover:text-ivory",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="gallery-filter"
                      className="absolute inset-0 rounded-full bg-gradient-gold"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative">
                    {name} <span className={cn("text-xs", active ? "text-ink/60" : "text-stone")}>{count}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      )}

      <motion.ul layout className="grid grid-flow-dense auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:gap-4 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visible.map((item, i) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className={cn("relative", shapeClass[item.shape])}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(i)}
                data-cursor="View"
                className="group relative block h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-ink-3 sm:rounded-3xl"
                aria-label={`Open photo: ${item.alt}`}
              >
                <Image
                  src={src(item.id, 1000)}
                  alt={item.alt}
                  fill
                  sizes={item.shape === "wide" ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute inset-x-4 bottom-4 flex translate-y-3 items-end justify-between gap-3 text-left opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <span>
                    <span className="block text-[0.65rem] font-semibold tracking-[0.25em] text-gold-300 uppercase">
                      {item.category}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm text-ivory">{item.alt}</span>
                  </span>
                  <Expand className="size-4 shrink-0 text-gold-200" aria-hidden />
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
  items: GalleryItem[];
  index: number | null;
  onChange: (i: number | null) => void;
}) {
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

  // Portalled to <body> so no transformed ancestor can trap the fixed overlay.
  return createPortal(
    <AnimatePresence>
      {open && item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-90 flex flex-col bg-ink/95 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onChange(null)}
        >
          <div className="flex items-center justify-between px-5 py-4 text-sm text-sand" onClick={(e) => e.stopPropagation()}>
            <span className="tabular-nums">
              {index + 1} <span className="text-stone">/ {items.length}</span>
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={() => onChange(null)}
              className="flex size-11 items-center justify-center rounded-full glass text-ivory"
              aria-label="Close"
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
                  enter: (d: number) => ({ x: d >= 0 ? "30%" : "-30%", opacity: 0, scale: 0.96 }),
                  center: { x: 0, opacity: 1, scale: 1 },
                  exit: (d: number) => ({ x: d >= 0 ? "-30%" : "30%", opacity: 0, scale: 0.96 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={onDragEnd}
                className="absolute inset-0 mx-4 cursor-grab active:cursor-grabbing sm:mx-20"
                onClick={(e) => e.stopPropagation()}
              >
                {loadedId !== item.id && (
                  <Loader2 className="absolute top-1/2 left-1/2 size-8 -translate-x-1/2 -translate-y-1/2 animate-spin text-gold-300" />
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
              className="absolute top-1/2 left-3 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full glass text-ivory transition-colors hover:text-gold-200 sm:flex"
              aria-label="Previous photo"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className="absolute top-1/2 right-3 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full glass text-ivory transition-colors hover:text-gold-200 sm:flex"
              aria-label="Next photo"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div className="px-5 py-5 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-gold-300 uppercase">{item.category}</p>
            <p className="mt-1 text-sm text-sand">{item.alt}</p>
            <p className="mt-2 text-xs text-stone sm:hidden">Swipe to browse</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
