"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Check, Info, RotateCcw, Sparkles } from "lucide-react";
import {
  backdropIds,
  carpetColours,
  colours,
  darkColours,
  drapeColours,
  flowerColours,
  flowerKinds,
  glowIds,
  glows,
  heightRange,
  namesMax,
  pieceGroups,
  pieceIds,
  presets,
  seatIds,
  surprise,
  widthRange,
  type ColourId,
  type PieceId,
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
  const [budget, setBudget] = useState("");
  const [eventId, setEventId] = useState(designEvents[0].id);

  const set = (change: Partial<StageDesign>) => setDesign((d) => ({ ...d, ...change }));
  const togglePiece = (p: PieceId) =>
    set({ pieces: design.pieces.includes(p) ? design.pieces.filter((x) => x !== p) : pieceIds.filter((x) => x === p || design.pieces.includes(x)) });

  const event = designEvents.find((e) => e.id === eventId)!;
  const hasCarpet = design.pieces.includes("pathway") || design.pieces.includes("pookalam");
  const names = {
    style: styles.find((s) => s.id === design.style)!.name,
    width: design.width,
    height: design.height,
    backdrop: t.backdrops[design.backdrop],
    drape: t.colours[design.drape],
    flowerColour: t.colours[design.flower],
    flowers: t.flowerKinds[design.flowers],
    seat: t.seats[design.seat],
    glow: t.glows[design.glow],
    items: design.pieces.map((p) => t.items[p]).join(", ") || t.nothing,
  };
  const message = [
    format(t.message, names),
    design.names.trim() && format(t.messageNames, { names: design.names.trim() }),
    budget && format(t.messageBudget, { budget }),
  ]
    .filter(Boolean)
    .join(" ");
  const contactHref = `/contact?${new URLSearchParams({ service: event.service, message })}`;

  const swatches = (list: ColourId[], value: ColourId, key: "drape" | "flower" | "carpet") =>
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
          <Check className={cn("size-4.5", darkColours.includes(id) ? "text-white" : "text-[#252522]")} strokeWidth={2.5} aria-hidden />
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

  const below = (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
      <div className="flex max-w-xl gap-3 rounded-2xl bg-warn-soft px-5 py-4 text-[0.9375rem] text-fg">
        <Info className="mt-0.5 size-5 shrink-0 text-gold-ink" strokeWidth={1.75} aria-hidden />
        <p>
          <strong className="font-semibold">{t.fun}</strong> {t.disclaimer} {t.scale}
        </p>
      </div>
      <button type="button" onClick={() => setDesign(surprise(design))} className={buttonClass({ variant: "outline", className: "shrink-0 self-start" })}>
        <Sparkles className="size-4" aria-hidden /> {t.surprise}
      </button>
    </div>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_27rem] xl:gap-8">
      <div className="sticky top-16 z-20 -mx-5 lg:top-22 lg:mx-0">
        <figure className="overflow-hidden bg-[#10170f] shadow-lift lg:rounded-3xl">
          <StageDrawing design={design} label={format(t.drawing, names)} />
        </figure>
        <div className="mt-5 hidden lg:block">{below}</div>
      </div>

      <div className="space-y-8 rounded-3xl bg-surface p-6 sm:p-8">
        <Group title={t.style}>
          {styles.map((s) => (
            <Chip key={s.id} on={design.style === s.id} onClick={() => setDesign({ ...presets[s.id], names: design.names })}>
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
        <Group title={t.seat}>
          {seatIds.map((id) => (
            <Chip key={id} on={design.seat === id} onClick={() => set({ seat: id })}>
              {t.seats[id]}
            </Chip>
          ))}
        </Group>
        {pieceGroups.map((group) => (
          <Group key={group.id} title={t.groups[group.id]}>
            {group.pieces.map((id) => (
              <Chip key={id} on={design.pieces.includes(id)} onClick={() => togglePiece(id)}>
                {t.items[id]}
              </Chip>
            ))}
          </Group>
        ))}
        {hasCarpet && <Group title={t.carpet}>{swatches(carpetColours, design.carpet, "carpet")}</Group>}
        <Group title={t.glow}>
          {glowIds.map((id) => (
            <Chip key={id} on={design.glow === id} onClick={() => set({ glow: id })}>
              <span className="flex items-center gap-2">
                <span aria-hidden className="size-4 rounded-full border border-white/40" style={{ background: glows[id][0] }} />
                {t.glows[id]}
              </span>
            </Chip>
          ))}
        </Group>
        <div>
          <label htmlFor="stage-names" className="font-semibold text-fg">
            {t.names}
          </label>
          <input
            id="stage-names"
            value={design.names}
            maxLength={namesMax}
            onChange={(e) => set({ names: e.target.value })}
            placeholder={t.namesExample}
            autoComplete="off"
            className="mt-3 min-h-12 w-full rounded-xl border border-edge bg-page px-4 text-base text-fg placeholder:text-fg-2 focus:border-brand"
          />
        </div>
        <Group title={t.event}>
          {designEvents.map((e) => (
            <Chip key={e.id} on={eventId === e.id} onClick={() => setEventId(e.id)}>
              {e.label[locale]}
            </Chip>
          ))}
        </Group>

        <div className="-mx-6 -mb-6 rounded-3xl bg-band p-6 text-on-band [--focus:var(--band-accent)] sm:-mx-8 sm:-mb-8 sm:p-8">
          <label htmlFor="stage-budget" className="t-h3">
            {t.budget}
          </label>
          <p className="mt-1 text-sm text-on-band-2">{t.budgetHint}</p>
          <select
            id="stage-budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="mt-3 min-h-12 w-full rounded-xl border border-on-band-2/60 bg-band-2 px-4 text-base text-on-band"
          >
            <option value="">{t.budgetNone}</option>
            {dict.form.budgetOptions.slice(0, -1).map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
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
      <div className="lg:hidden">{below}</div>
    </div>
  );
}
