import type { Metadata } from "next";
import { gallery, galleryPhotos } from "@/data/gallery";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { PageHeader, SamplePhotoNote } from "@/components/ui/page-header";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { EventsSection } from "@/components/sections/events-list";
import { CTA } from "@/components/sections/cta";

export async function generateMetadata({ params }: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = getDictionary(lang);
  return pageMetadata({ locale: lang, path: "/gallery", ...meta.gallery });
}

export default async function GalleryPage() {
  const { locale, dict } = await getI18n();
  const t = dict.pages.gallery;

  return (
    <>
      <PageHeader
        title={t.title}
        highlight={t.highlight}
        description={t.description}
        image="/gallery/lantern-garden.jpg"
        position="50% 75%"
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.gallery }]}
      />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SamplePhotoNote images={gallery.map((g) => g.id)} className="mb-6" />
          <GalleryGrid items={galleryPhotos(locale)} />
        </div>
      </section>
      <EventsSection />
      <CTA />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.common.home, path: "/" },
          { name: dict.nav.gallery, path: "/gallery" },
        ])}
      />
    </>
  );
}
