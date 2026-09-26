import { getProcessSteps } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProcessTimeline } from "@/components/sections/process-timeline";

export async function Process() {
  const { locale, dict } = await getI18n();
  const t = dict.process;

  return (
    <section className="bg-ink py-24 text-ivory sm:py-32">
      <div className="container-x">
        <SectionHeading tone="dark" eyebrow={t.eyebrow} title={t.title} highlight={t.highlight} description={t.description} />
        <ProcessTimeline steps={getProcessSteps(locale)} stepLabel={t.step} />
      </div>
    </section>
  );
}
