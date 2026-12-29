import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { homeGallery } from "@/data/gallery";
import { getServices } from "@/data/services";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { faqJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { Hero } from "@/components/sections/hero";
import { Availability } from "@/components/sections/availability";
import { About } from "@/components/sections/about";
import { ServicesGrid } from "@/components/sections/services-grid";
import { SignatureStyles } from "@/components/sections/signature-styles";
import { DesignerTeaser } from "@/components/sections/designer-teaser";
import { AllWork } from "@/components/sections/all-work";
import { Packages } from "@/components/sections/packages";
import { EstimatorSection } from "@/components/sections/estimator-section";
import { EventsSection } from "@/components/sections/events-list";
import { Films } from "@/components/sections/films";
import { Process } from "@/components/sections/process";
import { Testimonials } from "@/components/sections/testimonials";
import { ServiceAreas } from "@/components/sections/service-areas";
import { FAQ } from "@/components/sections/faq";
import { CTA } from "@/components/sections/cta";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { SamplePhotoNote } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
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
      <Hero />
      <Availability services={getServices(locale).map(({ slug, title }) => ({ slug, title }))} />
      <About />

      <section id="services" className="scroll-mt-20 pb-20 sm:pb-28">
        <div className="container-x">
          <SectionHeading title={dict.services.title} highlight={dict.services.highlight} description={dict.services.description} />
          <div className="mt-10 sm:mt-12">
            <ServicesGrid swipeOnMobile />
          </div>
          <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <SamplePhotoNote className="max-w-md" />
            <SmartLink href="/services" className={buttonClass({ variant: "outline" })}>
              {dict.services.explore} <ArrowRight className="size-4" aria-hidden />
            </SmartLink>
          </div>
        </div>
      </section>

      <SignatureStyles />
      <DesignerTeaser />
      <EventsSection />
      <Films />

      <section id="gallery" className="scroll-mt-20 pb-20 sm:pb-28">
        <div className="container-x">
          <SectionHeading align="center" title={dict.gallery.title} highlight={dict.gallery.highlight} description={dict.gallery.description} />
          <GalleryGrid items={homeGallery(locale)} showFilters={false} className="mt-12" />
          <div className="mt-10 flex flex-col items-center gap-5 text-center">
            <SamplePhotoNote />
            <SmartLink href="/gallery" className={buttonClass({ variant: "outline", size: "lg" })}>
              {dict.gallery.viewAll} <ArrowRight className="size-4" aria-hidden />
            </SmartLink>
          </div>
        </div>
      </section>

      <AllWork />
      {siteConfig.show.estimator && <EstimatorSection />}
      {siteConfig.show.packages && <Packages />}
      <Process />
      <Testimonials />
      <ServiceAreas />
      <FAQ />
      <CTA />
      <JsonLd data={faqJsonLd(locale)} />
    </>
  );
}
