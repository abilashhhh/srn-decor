import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { Estimator } from "@/components/sections/estimator";

export async function EstimatorSection() {
  const { dict } = await getI18n();
  const t = dict.estimator;

  return (
    <section id="estimate" className="scroll-mt-24 py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading title={t.title} highlight={t.highlight} description={t.description} />
        <Estimator />
      </div>
    </section>
  );
}
