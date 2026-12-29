import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { PageHeader, SamplePhotoNote } from "@/components/ui/page-header";
import { ServicesGrid } from "@/components/sections/services-grid";
import { AllWork } from "@/components/sections/all-work";
import { Process } from "@/components/sections/process";
import { CTA } from "@/components/sections/cta";
import { Promises } from "@/components/sections/promises";
import { SignatureStyles } from "@/components/sections/signature-styles";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = getDictionary(lang);
  return pageMetadata({ locale: lang, path: "/services", ...meta.services });
}

export default async function ServicesPage() {
  const { locale, dict } = await getI18n();
  const t = dict.pages.services;

  return (
    <>
      <PageHeader
        title={t.title}
        highlight={t.highlight}
        description={t.description}
        image="1744891470493-44321ef136a2"
        position="50% 40%"
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.services }]}
      />
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <ServicesGrid />
          <SamplePhotoNote className="mt-6" />
        </div>
      </section>
      <Promises />
      <SignatureStyles />
      <AllWork />
      <Process />
      <CTA />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.common.home, path: "/" },
          { name: dict.nav.services, path: "/services" },
        ])}
      />
    </>
  );
}
