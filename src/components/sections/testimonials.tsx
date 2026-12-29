import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getTestimonials } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonClass } from "@/components/ui/button";
import { TestimonialCarousel } from "@/components/sections/testimonial-carousel";

/** Real reviews only: hidden until there are some in data/content.ts. */
export async function Testimonials() {
  const { locale, dict } = await getI18n();
  const t = dict.testimonials;
  const items = getTestimonials(locale);
  if (items.length === 0) return null;
  const { profileUrl, reviewUrl } = siteConfig.google;

  return (
    <section className="py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading align="center" title={t.title} highlight={t.highlight} description={t.description} />
        <TestimonialCarousel items={items} />
        {(profileUrl || reviewUrl) && (
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {[
              [profileUrl, t.readAll],
              [reviewUrl, t.review],
            ].map(
              ([url, label]) =>
                url && (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: "outline" })}>
                    {label} <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                ),
            )}
          </div>
        )}
      </div>
    </section>
  );
}
