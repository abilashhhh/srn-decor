import type { Metadata } from "next";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { ServicesGrid } from "@/components/sections/services-grid";
import { WhyUs } from "@/components/sections/why-us";
import { Process } from "@/components/sections/process";
import { CTA } from "@/components/sections/cta";

export const metadata: Metadata = {
  title: "Services — Weddings, Receptions, Birthdays & Corporate Events",
  description:
    "Wedding mandapams, reception stages, Haldi & Mehendi, birthday and baby shower décor, corporate events, stage lighting & sound, and traditional Kerala decorations in Palakkad.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our services"
        title="Every occasion,"
        highlight="beautifully handled."
        description="Explore what we create — each service can be tailored to your traditions, venue and budget."
        image="1744805624954-a6686543c3ff"
        crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
      />
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <ServicesGrid />
        </div>
      </section>
      <WhyUs />
      <Process />
      <CTA />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
    </>
  );
}
