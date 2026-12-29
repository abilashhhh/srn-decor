import { siteConfig } from "@/config/site";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { Estimator, type EstimatorStart } from "@/components/sections/estimator";

export async function EstimatorSection({ start }: { start?: EstimatorStart }) {
  if (!siteConfig.show.estimator) return null;
  const { dict } = await getI18n();
  const t = dict.estimator;

  return (
    <section id="estimate" className="scroll-mt-16 bg-tint py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading title={t.title} highlight={t.highlight} description={t.description} />
        <Estimator start={start} />
      </div>
    </section>
  );
}
