import type { Metadata } from "next";
import { gallery } from "@/data/gallery";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { CTA } from "@/components/sections/cta";

export const metadata: Metadata = {
  title: "Gallery — Wedding, Reception & Event Décor",
  description:
    "Browse wedding mandapams, reception stages, Haldi setups, birthday balloon décor, corporate stages and traditional Kerala decorations by SRN Decorations, Palakkad.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title="A celebration"
        highlight="of celebrations."
        description="Filter by occasion and tap any photo to view it full screen. Swipe or use your arrow keys to browse."
        image="1587271407850-8d438ca9fdf2"
        crumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
      />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <GalleryGrid items={gallery} />
        </div>
      </section>
      <CTA />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
        ])}
      />
    </>
  );
}
