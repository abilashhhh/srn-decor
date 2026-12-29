import type { Metadata } from "next";
import { estimatorTiers } from "@/data/estimator";
import { getService } from "@/data/services";
import { format, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { isIsoDate } from "@/lib/dates";
import { guestBucket } from "@/lib/enquiry";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { ContactSection } from "@/components/sections/contact";
import { ServiceAreas } from "@/components/sections/service-areas";
import { FAQ } from "@/components/sections/faq";
import type { EnquiryDefaults } from "@/components/forms/enquiry-form";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = getDictionary(lang);
  return pageMetadata({ locale: lang, path: "/contact", ...meta.contact });
}

function param(value: string | string[] | undefined, max = 120) {
  return typeof value === "string" ? value.slice(0, max) : undefined;
}

export default async function ContactPage({ searchParams }: PageProps<"/[lang]/contact">) {
  const { locale, dict } = await getI18n();
  const t = dict.pages.contact;
  const sp = await searchParams;

  // Pre-fill from the home page, the budget estimator, the stage designer, a package or an event.
  const service = getService(locale, param(sp.service) ?? "");
  const guests = Number(param(sp.guests));
  const guestRange = param(sp.guestRange);
  const date = param(sp.date);
  const tier = estimatorTiers.find((x) => x.id === param(sp.package));

  const defaults: EnquiryDefaults = {
    eventType: service?.title,
    eventDate: isIsoDate(date) ? date : undefined,
    location: param(sp.place),
    guests:
      Number.isFinite(guests) && guests > 0
        ? guestBucket(guests, dict.form.guestOptions)
        : dict.form.guestOptions.find((o) => o === guestRange),
    message:
      param(sp.message, 1500) ??
      (tier &&
        (service
          ? format(dict.form.prefillPackage, { tier: tier.label[locale], service: service.title })
          : format(dict.form.prefillTier, { tier: tier.label[locale] }))),
  };

  return (
    <>
      <PageHeader
        title={t.title}
        highlight={t.highlight}
        description={t.description}
        image="1772127822525-7eda37383b9f"
        position="50% 45%"
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.contact }]}
      />
      <ContactSection defaults={defaults} />
      <ServiceAreas />
      <FAQ />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.common.home, path: "/" },
          { name: dict.nav.contact, path: "/contact" },
        ])}
      />
    </>
  );
}
