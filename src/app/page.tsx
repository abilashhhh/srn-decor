import { ArrowRight } from "lucide-react";
import { gallery } from "@/data/gallery";
import { faqJsonLd, JsonLd } from "@/lib/seo";
import { Hero } from "@/components/sections/hero";
import { Marquee } from "@/components/sections/marquee";
import { About } from "@/components/sections/about";
import { ServicesGrid } from "@/components/sections/services-grid";
import { WhyUs } from "@/components/sections/why-us";
import { Process } from "@/components/sections/process";
import { Estimator } from "@/components/sections/estimator";
import { Testimonials } from "@/components/sections/testimonials";
import { ServiceAreas } from "@/components/sections/service-areas";
import { FAQ } from "@/components/sections/faq";
import { CTA } from "@/components/sections/cta";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { Reveal } from "@/components/ui/motion";
import { buttonClass } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <About />

      <section id="services" className="scroll-mt-24 py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="What we do"
            title="Décor for every"
            highlight="chapter of life."
            description="From the first Noolukettu to golden anniversaries — one trusted team for every occasion your family celebrates."
          />
          <div className="mt-16">
            <ServicesGrid />
          </div>
          <Reveal className="mt-12 flex justify-center">
            <SmartLink href="/services" className={buttonClass({ variant: "outline", size: "lg" })}>
              Explore all services <ArrowRight className="size-4" />
            </SmartLink>
          </Reveal>
        </div>
      </section>

      <WhyUs />
      <Process />
      <Estimator />

      <section id="gallery" className="scroll-mt-24 py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Gallery"
            title="Moments we've"
            highlight="dressed up."
            description="A glimpse of the stages, mandapams and celebrations we love creating."
          />
          <GalleryGrid items={gallery.slice(0, 12)} showFilters={false} className="mt-16" />
          <Reveal className="mt-12 flex justify-center">
            <SmartLink href="/gallery" className={buttonClass({ size: "lg" })}>
              View full gallery <ArrowRight className="size-4" />
            </SmartLink>
          </Reveal>
        </div>
      </section>

      <Testimonials />
      <ServiceAreas />
      <FAQ />
      <CTA />
      <JsonLd data={faqJsonLd()} />
    </>
  );
}
