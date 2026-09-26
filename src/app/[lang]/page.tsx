import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { galleryPhotos, gallery } from "@/data/gallery";
import { eventTypeOptions } from "@/data/services";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { faqJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { Hero } from "@/components/sections/hero";
import { Marquee } from "@/components/sections/marquee";
import { About } from "@/components/sections/about";
import { ServicesGrid } from "@/components/sections/services-grid";
import { WhyUs } from "@/components/sections/why-us";
import { SignatureStyles } from "@/components/sections/signature-styles";
import { Process } from "@/components/sections/process";
import { EstimatorSection } from "@/components/sections/estimator-section";
import { Testimonials } from "@/components/sections/testimonials";
import { ServiceAreas } from "@/components/sections/service-areas";
import { FAQ } from "@/components/sections/faq";
import { CTA } from "@/components/sections/cta";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { Reveal } from "@/components/ui/motion";
import { buttonClass } from "@/components/ui/button";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata({ locale: lang, path: "/", description: getDictionary(lang).meta.description });
}

export default async function HomePage() {
  const { locale, dict } = await getI18n();

  return (
    <>
      <Hero eventTypes={eventTypeOptions(locale, dict.form.otherEvent)} />
      <Marquee />
      <About />

      <section id="services" className="scroll-mt-24 bg-cream py-24 sm:py-32">
        <div className="container-x">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              align="left"
              eyebrow={dict.services.eyebrow}
              title={dict.services.title}
              highlight={dict.services.highlight}
              description={dict.services.description}
            />
            <Reveal className="hidden shrink-0 lg:block">
              <SmartLink href="/services" className={buttonClass({ variant: "outline" })}>
                {dict.services.explore} <ArrowRight className="size-4" />
              </SmartLink>
            </Reveal>
          </div>
          <div className="mt-14 sm:mt-16">
            <ServicesGrid swipeOnMobile />
          </div>
          <Reveal className="mt-12 lg:hidden">
            <SmartLink href="/services" className={buttonClass({ variant: "outline", className: "w-full sm:w-auto" })}>
              {dict.services.explore} <ArrowRight className="size-4" />
            </SmartLink>
          </Reveal>
        </div>
      </section>

      <SignatureStyles />
      <WhyUs />
      <Process />
      <EstimatorSection />

      <section id="gallery" className="scroll-mt-24 bg-cream py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow={dict.gallery.eyebrow}
            title={dict.gallery.title}
            highlight={dict.gallery.highlight}
            description={dict.gallery.description}
          />
          <GalleryGrid items={galleryPhotos(locale, gallery.slice(0, 14))} showFilters={false} className="mt-16" />
          <Reveal className="mt-12 flex justify-center">
            <SmartLink href="/gallery" className={buttonClass({ size: "lg", className: "w-full sm:w-auto" })}>
              {dict.gallery.viewAll} <ArrowRight className="size-4" />
            </SmartLink>
          </Reveal>
        </div>
      </section>

      <Testimonials />
      <ServiceAreas />
      <FAQ />
      <CTA />
      <JsonLd data={faqJsonLd(locale)} />
    </>
  );
}
