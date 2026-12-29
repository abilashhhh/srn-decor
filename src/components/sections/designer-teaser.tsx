import { ArrowRight } from "lucide-react";
import { presets } from "@/data/designer";
import { getStyles } from "@/data/styles";
import { format } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { StageDrawing } from "@/components/designer/stage-drawing";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";

/** Invitation to the "Design your stage" tool. */
export async function DesignerTeaser() {
  const { locale, dict } = await getI18n();
  const t = dict.designer;
  const design = presets.royal;
  const label = format(t.drawing, {
    width: design.width,
    style: getStyles(locale).find((s) => s.id === design.style)!.name,
    backdrop: t.backdrops[design.backdrop],
    flowers: t.flowerKinds[design.flowers],
  });

  return (
    <section className="py-20 sm:py-28">
      <div className="container-x grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <Reveal className="overflow-hidden rounded-3xl bg-[#10231b] shadow-lift">
          <StageDrawing design={design} label={label} />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="t-h2 text-fg">
            {t.teaserTitle} {t.teaserHighlight}
          </h2>
          <p className="mt-5 text-[1.0625rem] text-fg-2 ml:text-base">{t.teaserText}</p>
          <p className="mt-4 border-l-2 border-gold pl-4 text-[0.9375rem] text-fg-2">
            <strong className="font-semibold text-fg">{t.funTitle}.</strong> {t.fun}
          </p>
          <SmartLink href="/design-your-stage" className={buttonClass({ size: "lg", className: "mt-8" })}>
            {t.open} <ArrowRight className="size-4.5" aria-hidden />
          </SmartLink>
        </Reveal>
      </div>
    </section>
  );
}
