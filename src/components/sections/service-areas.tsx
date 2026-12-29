import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { AreaMap } from "@/components/sections/area-map";

/** Where we work, on a real map of Palakkad. */
export async function ServiceAreas() {
  const { dict } = await getI18n();
  const t = dict.areas;

  return (
    <section id="areas" className="scroll-mt-16 bg-band text-on-band [--focus:var(--band-accent)]">
      <div className="container-x flex flex-col gap-6 pt-20 pb-12 sm:pt-28 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading tone="band" title={t.title} highlight={t.highlight} description={t.description} />
        <SmartLink href="/contact" className="link-underline shrink-0 self-start pb-1 font-semibold text-band-accent lg:self-end">
          {t.further}
        </SmartLink>
      </div>
      <AreaMap />
    </section>
  );
}
