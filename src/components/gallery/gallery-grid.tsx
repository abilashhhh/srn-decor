"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, motion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { galleryCategories, type GalleryCategory, type GalleryPhoto } from "@/data/gallery";
import { siteConfig } from "@/config/site";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cn, photo } from "@/lib/utils";
import { getLenis } from "@/lib/lenis";

const ease = [0.16, 1, 0.3, 1] as const;
const noopSubscribe = () => () => {};

/**
 * Photos close to their own shapes: columns of mixed heights, broken by a
 * full-width photograph wherever one is marked `featured`.
 */
function toBlocks(items: GalleryPhoto[]) {
  const blocks: { featured: boolean; start: number; items: GalleryPhoto[] }[] = [];
  items.forEach((item, i) => {
    const last = blocks.at(-1);
    if (item.featured) blocks.push({ featured: true, start: i, items: [item] });
    else if (last && !last.featured) last.items.push(item);
    else blocks.push({ featured: false, start: i, items: [item] });
  });
  return blocks;
}

type Placed = { item: GalleryPhoto; index: number };

/** Each photo goes to the shortest column so far; the columns then stretch to end level (cropping slightly). */
function toColumns(placed: Placed[], count: number) {
  const columns = Array.from({ length: count }, () => ({ height: 0, photos: [] as Placed[] }));
  for (const p of placed) {
    const shortest = columns.reduce((a, b) => (b.height < a.height - 0.01 ? b : a));
    shortest.photos.push(p);
    shortest.height += 1 / p.item.ratio;
  }
  return { columns, aspect: (count * count) / columns.reduce((sum, c) => sum + c.height, 0) };
}

function Masonry({ placed, count, onOpen, className }: { placed: Placed[]; count: number; onOpen: (i: number) => void; className?: string }) {
  const { columns, aspect } = toColumns(placed, count);
  return (
    <div className={cn("gap-3 sm:gap-4", className)} style={{ aspectRatio: aspect }}>
      {columns.map((column) => (
        <div key={column.photos[0].item.id} className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4">
          {column.photos.map(({ item, index }) => (
            <Tile key={item.id} item={item} grow={1 / item.ratio} onOpen={() => onOpen(index)} />
          ))}
        </div>
      ))}
    </div>
  );
}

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

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  );
  const filters = ["all", ...galleryCategories.filter((c) => items.some((i) => i.category === c))] as const;

  return (
    <div className={className}>
      {showFilters && (
        <LayoutGroup id="gallery-filters">
          <div
            role="toolbar"
            aria-label={t.filterLabel}
            className="no-scrollbar -mx-5 mb-8 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:mb-10 sm:flex-wrap sm:px-0"
          >
            {filters.map((name) => {
              const active = filter === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setFilter(name)}
                  aria-pressed={active}
                  className={cn(
                    "relative isolate min-h-11 shrink-0 rounded-full px-5 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors duration-300",
                    active ? "text-on-brand" : "text-fg-2 hover:text-fg",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="gallery-filter"
                      className="absolute inset-0 -z-10 rounded-full bg-brand"
                      transition={{ duration: 0.45, ease }}
                    />
                  )}
                  {name === "all" ? t.all : t.categories[name]}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease }}
          className="space-y-3 sm:space-y-4"
        >
          {toBlocks(visible).map((block) => {
            const [first] = block.items;
            if (block.featured || block.items.length === 1) {
              return <Tile key={first.id} item={first} featured onOpen={() => setOpenIndex(block.start)} />;
            }
            const placed = block.items.map((item, i) => ({ item, index: block.start + i }));
            // Two columns on phones, three on wide screens. The hidden one is never downloaded.
            const three = placed.length > 2;
            return (
              <Fragment key={first.id}>
                <Masonry placed={placed} count={2} onOpen={setOpenIndex} className={cn("flex", three && "lg:hidden")} />
                {three && <Masonry placed={placed} count={3} onOpen={setOpenIndex} className="hidden lg:flex" />}
              </Fragment>
            );
          })}
        </motion.div>
      </AnimatePresence>

      <Lightbox items={visible} index={openIndex} onChange={setOpenIndex} />
    </div>
  );
}

function Tile({ item, featured = false, grow, onOpen }: { item: GalleryPhoto; featured?: boolean; grow?: number; onOpen: () => void }) {
  const { dict } = useI18n();
  const t = dict.gallery;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "group relative block min-h-0 w-full overflow-hidden rounded-xl bg-hair sm:rounded-2xl",
        featured && "aspect-3/2 sm:aspect-21/9",
      )}
      style={grow ? { flex: `${grow} 1 0` } : undefined}
      aria-label={format(t.openPhoto, { alt: item.alt })}
    >
      <Image
        src={photo(item.id, featured ? 2200 : 1100)}
        alt={item.alt}
        fill
        sizes={featured ? "100vw" : "(min-width: 1024px) 32vw, 50vw"}
        className={cn("object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-[1.04]", featured && "object-[50%_62%]")}
      />
      <span
        aria-hidden
        className="shade-b absolute inset-0 flex items-end p-5 text-left text-[0.9375rem] leading-snug text-on-band opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-sm:hidden"
      >
        {item.alt}
      </span>
    </button>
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
          className="fixed inset-0 z-90 flex flex-col bg-[#0b1410] text-on-band"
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
                  src={photo(item.id, 2000)}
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
            {!siteConfig.confirmed.photos && <p className="mt-2 text-sm text-on-band-2">{dict.common.sampleNote}</p>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
