import { getTestimonials } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { TestimonialCarousel } from "@/components/sections/testimonial-carousel";

export async function Testimonials() {
  const { locale, dict } = await getI18n();
  const t = dict.testimonials;

  return (
    <section className="py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} highlight={t.highlight} description={t.description} />
        <TestimonialCarousel items={getTestimonials(locale)} />
      </div>
    </section>
  );
}
