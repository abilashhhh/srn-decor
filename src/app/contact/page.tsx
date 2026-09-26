import type { Metadata } from "next";
import { getService } from "@/data/services";
import { guestBucket } from "@/lib/enquiry";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { ContactSection } from "@/components/sections/contact";
import { ServiceAreas } from "@/components/sections/service-areas";
import { FAQ } from "@/components/sections/faq";
import type { EnquiryDefaults } from "@/components/forms/enquiry-form";

export const metadata: Metadata = {
  title: "Contact & Book a Consultation",
  description:
    "Plan your wedding, reception, birthday or corporate event with SRN Decorations, Palakkad. Call, WhatsApp or send an enquiry for ideas, availability and a quote.",
  alternates: { canonical: "/contact" },
};

function param(value: string | string[] | undefined) {
  return typeof value === "string" ? value.slice(0, 120) : undefined;
}

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const sp = await searchParams;

  // Pre-fill from the budget estimator or a service page.
  const service = getService(param(sp.service) ?? "");
  const guests = Number(param(sp.guests));
  const estimate = param(sp.estimate);
  const style = param(sp.style);

  const defaults: EnquiryDefaults = {
    eventType: service?.title,
    guests: Number.isFinite(guests) && guests > 0 ? guestBucket(guests) : undefined,
    message:
      estimate && style
        ? `I used the budget estimator: ${style} style, about ${guests} guests — estimate ${estimate}.`
        : undefined,
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's plan something"
        highlight="beautiful."
        description="Call, WhatsApp or send us the details below — we usually reply within a few hours."
        image="1789971649652-ae5dfeeaa7b4"
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />
      <ContactSection defaults={defaults} />
      <ServiceAreas />
      <FAQ />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
    </>
  );
}
