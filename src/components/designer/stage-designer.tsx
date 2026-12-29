"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Check, PartyPopper, RotateCcw, Shuffle } from "lucide-react";
import {
  backdropIds,
  colours,
  drapeColours,
  flowerColours,
  flowerKinds,
  heightRange,
  pieceGroups,
  presets,
  surprise,
  togglePiece,
  widthRange,
  type ColourId,
  type StageDesign,
} from "@/data/designer";
import { estimatorEvents } from "@/data/estimator";
import type { DecorStyle, DecorStyleId } from "@/data/styles";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { StageDrawing } from "@/components/designer/stage-drawing";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { WhatsAppLink } from "@/components/ui/contact-links";

const designEvents = estimatorEvents.filter((e) => e.id !== "corporate");

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="font-semibold text-fg">{title}</legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "min-h-11 rounded-full border px-4 py-1.5 text-[0.9375rem] leading-snug font-medium transition-colors",
        on ? "border-brand bg-brand text-on-brand" : "border-hair text-fg hover:border-edge",
      )}
    >
      {children}
    </button>
  );
}

export function StageDesigner({ styles, initialStyle }: { styles: DecorStyle[]; initialStyle: DecorStyleId }) {
  const { locale, dict } = useI18n();
  const t = dict.designer;
  const [design, setDesign] = useState<StageDesign>(presets[initialStyle]);
  const [eventId, setEventId] = useState(designEvents[0].id);

  const set = (change: Partial<StageDesign>) => setDesign((d) => ({ ...d, ...change }));

  const names = {
    style: styles.find((s) => s.id === design.style)!.name,
    width: design.width,
    height: design.height,
    backdrop: t.backdrops[design.backdrop],
    drape: t.colours[design.drape],
    flowerColour: t.colours[design.flower],
    flowers: t.flowerKinds[design.flowers],
    items: design.pieces.map((p) => t.items[p]).join(", ") || t.none,
  };
  const message = format(t.message, names);
  const contactHref = `/contact?${new URLSearchParams({ service: designEvents.find((e) => e.id === eventId)!.service, message })}`;

  const swatches = (list: ColourId[], value: ColourId, key: "drape" | "flower") =>
    list.map((id) => (
      <button
        key={id}
        type="button"
        aria-pressed={value === id}
        aria-label={t.colours[id]}
        title={t.colours[id]}
        onClick={() => set({ [key]: id })}
        className={cn(
          "flex size-11 items-center justify-center rounded-full border transition-shadow",
          value === id ? "border-page ring-2 ring-brand" : "border-edge hover:ring-2 hover:ring-hair",
        )}
        style={{ background: colours[id] }}
      >
        {value === id && (
          <Check className={cn("size-4.5", ["maroon", "green", "brown", "red", "purple", "navy", "orange"].includes(id) ? "text-white" : "text-[#252522]")} strokeWidth={2.5} aria-hidden />
        )}
      </button>
    ));

  const slider = (key: "width" | "height", label: string, range: typeof widthRange) => (
    <div className="w-full">
      <div className="flex items-baseline justify-between">
        <label htmlFor={`stage-${key}`} className="text-[0.9375rem] text-fg-2">
          {label}
        </label>
        <output htmlFor={`stage-${key}`} className="text-lg font-semibold text-fg tabular-nums">
          {format(t.feet, { n: design[key] })}
        </output>
      </div>
      <input
        id={`stage-${key}`}
        type="range"
        {...range}
        value={design[key]}
        aria-valuetext={format(t.feet, { n: design[key] })}
        onChange={(e) => set({ [key]: Number(e.target.value) })}
        className="range-ink w-full"
        style={{ "--fill": `${((design[key] - range.min) / (range.max - range.min)) * 100}%` } as CSSProperties}
      />
    </div>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_27rem] xl:gap-8">
      <div className="sticky top-16 z-20 -mx-5 lg:top-22 lg:mx-0">
        <figure className="overflow-hidden bg-[#10231b] shadow-lift lg:rounded-3xl">
          <StageDrawing design={design} label={format(t.drawing, names)} />
        </figure>
        <p className="mt-3 hidden text-sm text-fg-2 lg:block">
          {t.scale} {t.note}
        </p>
      </div>

      <div className="space-y-8 rounded-3xl bg-surface p-6 sm:p-8">
        <div className="flex gap-3.5 rounded-2xl border border-gold/60 bg-page p-4">
          <PartyPopper className="mt-0.5 size-5 shrink-0 text-gold-ink" strokeWidth={1.6} aria-hidden />
          <p className="text-[0.9375rem] leading-normal text-fg-2">
            <strong className="block font-semibold text-fg">{t.funTitle}</strong>
            {t.fun}
          </p>
        </div>
        <button type="button" onClick={() => setDesign(surprise(design.style))} className={buttonClass({ variant: "outline", className: "w-full" })}>
          <Shuffle className="size-4" aria-hidden /> {t.surprise}
        </button>
        <Group title={t.style}>
          {styles.map((s) => (
            <Chip key={s.id} on={design.style === s.id} onClick={() => setDesign(presets[s.id])}>
              {s.name}
            </Chip>
          ))}
        </Group>
        <Group title={t.backdrop}>
          {backdropIds.map((id) => (
            <Chip key={id} on={design.backdrop === id} onClick={() => set({ backdrop: id })}>
              {t.backdrops[id]}
            </Chip>
          ))}
        </Group>
        <Group title={t.drape}>{swatches(drapeColours, design.drape, "drape")}</Group>
        <Group title={t.size}>
          {slider("width", t.width, widthRange)}
          {slider("height", t.height, heightRange)}
        </Group>
        <Group title={t.flowers}>
          {flowerKinds.map((id) => (
            <Chip key={id} on={design.flowers === id} onClick={() => set({ flowers: id })}>
              {t.flowerKinds[id]}
            </Chip>
          ))}
        </Group>
        {design.flowers !== "none" && <Group title={t.flowerColour}>{swatches(flowerColours, design.flower, "flower")}</Group>}
        {pieceGroups.map((g) => (
          <Group key={g.id} title={t.groups[g.id]}>
            {g.pieces.map((id) => (
              <Chip key={id} on={design.pieces.includes(id)} onClick={() => set({ pieces: togglePiece(design.pieces, id) })}>
                {t.items[id]}
              </Chip>
            ))}
          </Group>
        ))}
        <Group title={t.event}>
          {designEvents.map((e) => (
            <Chip key={e.id} on={eventId === e.id} onClick={() => setEventId(e.id)}>
              {e.label[locale]}
            </Chip>
          ))}
        </Group>

        <div className="-mx-6 -mb-6 rounded-3xl bg-band p-6 text-on-band [--focus:var(--band-accent)] sm:-mx-8 sm:-mb-8 sm:p-8">
          <p className="text-sm text-on-band-2">{t.fun}</p>
          <div className="mt-6 grid gap-3">
            <SmartLink href={contactHref} prefetch={false} className={buttonClass({ variant: "band", size: "lg" })}>
              {t.send} <ArrowRight className="size-4" aria-hidden />
            </SmartLink>
            <WhatsAppLink message={message} className={buttonClass({ variant: "outline-band", size: "lg" })}>
              <WhatsAppIcon className="size-4" /> {t.sendWhatsApp}
            </WhatsAppLink>
          </div>
          <button type="button" onClick={() => setDesign(presets[design.style])} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-on-band-2 hover:text-on-band">
            <RotateCcw className="size-4" aria-hidden /> {t.reset}
          </button>
        </div>
      </div>
      <p className="text-sm text-fg-2 lg:hidden">
        {t.scale} {t.note}
      </p>
    </div>
  );
}
