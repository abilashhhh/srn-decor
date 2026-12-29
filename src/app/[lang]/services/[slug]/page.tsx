import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getService, serviceSlugs } from "@/data/services";
import { gallery, type GalleryPhoto } from "@/data/gallery";
import { format, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { formatINR, unsplash } from "@/lib/utils";
import { breadcrumbJsonLd, JsonLd, pageMetadata, serviceJsonLd } from "@/lib/seo";
import { PageHeader, SamplePhotoNote } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { CallLink, WhatsAppLink } from "@/components/ui/contact-links";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { ServicesGrid } from "@/components/sections/services-grid";
import { EventsSection } from "@/components/sections/events-list";
import { Films } from "@/components/sections/films";
import { Process } from "@/components/sections/process";
import { CTA } from "@/components/sections/cta";
import { Packages } from "@/components/sections/packages";

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const service = getService(lang, slug);
  if (!service) return {};
  const title = format(getDictionary(lang).meta.serviceTitle, { service: service.title });
  const metadata = pageMetadata({ locale: lang, path: `/services/${service.slug}`, title, description: service.short });
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      images: [{ url: unsplash(service.image, 1200, 630), width: 1200, height: 630, alt: service.title }],
    },
  };
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { slug } = await params;
  const { locale, dict } = await getI18n();
  const service = getService(locale, slug);
  if (!service) notFound();
  const t = dict.pages.service;

  const photos: GalleryPhoto[] = service.gallery.map((id) => {
    const known = gallery.find((g) => g.id === id);
    return {
      id,
      alt: known?.alt[locale] ?? format(dict.gallery.photoAlt, { title: service.title }),
      category: service.category,
      ratio: known?.ratio ?? 1.5,
    };
  });

  const heading = "t-h3 text-fg";
  const range = ([a, b]: readonly [number, number, ...unknown[]]) => `${a.toLocaleString("en-IN")} – ${b.toLocaleString("en-IN")}`;
  const { facts } = service;
  const glance = [
    { label: dict.facts.guests, value: range(facts.guests) },
    { label: dict.facts.setup, value: format(dict.facts.hours, { range: range(facts.setupHours) }) },
    { label: dict.facts.lead, value: format(dict.facts[facts.lead[2]], { range: range(facts.lead) }) },
    { label: dict.facts.crew, value: format(dict.facts.people, { range: range(facts.crew) }) },
  ];

  return (
    <>
      <PageHeader
        titleAlt={service.titleAlt}
        title={service.title}
        description={service.short}
        image={service.image}
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.services, href: "/services" }, { label: service.title }]}
      />

      <section className="py-20 sm:py-28">
        <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <Reveal>
              <p className="max-w-[62ch] text-[1.2rem] leading-relaxed text-pretty text-fg ml:text-[1.05rem] ml:leading-loose">
                {service.description}
              </p>
            </Reveal>

            {siteConfig.confirmed.facts && (
              <Reveal delay={0.05}>
                <h2 className={`${heading} mt-12`}>{dict.facts.title}</h2>
                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
                  {glance.map((f) => (
                    <div key={f.label}>
                      <dt className="label text-fg-2">{f.label}</dt>
                      <dd className="mt-0.5 font-medium text-fg tabular-nums">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}

            <Reveal delay={0.1}>
              <h2 className={`${heading} mt-12`}>{t.touches}</h2>
              <ul className="mt-4 grid sm:grid-cols-2 sm:gap-x-10">
                {service.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 py-2">
                    <Check className="mt-1 size-4.5 shrink-0 text-gold-ink" strokeWidth={1.75} aria-hidden />
                    <span className="text-fg">{h}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.15}>
              <h2 className={`${heading} mt-12`}>{t.perfectFor}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {service.idealFor.map((x) => (
                  <li key={x} className="rounded-full border border-gold/60 px-4 py-1.5 text-[0.9375rem] text-fg">
                    {x}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:sticky lg:top-28 lg:self-start">
            <aside className="rounded-3xl bg-surface p-7 shadow-lift sm:p-9">
              <p className="t-h2 text-fg">
                {siteConfig.confirmed.prices ? format(t.price, { price: formatINR(service.startingFrom) }) : dict.packages.contactPricing}
              </p>
              <p className="mt-1 text-sm text-fg-2">{dict.packages.priceHint}</p>

              <h2 className="mt-7 font-medium text-fg">{t.included}</h2>
              <ul className="mt-4 space-y-3">
                {service.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-base text-fg">
                    <Check className="mt-1 size-4.5 shrink-0 text-gold-ink" strokeWidth={1.75} aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-9 grid gap-3">
                <SmartLink href={`/contact?service=${service.slug}`} className={buttonClass({ size: "lg" })}>
                  {dict.common.bookConsultation} <ArrowRight className="size-4" aria-hidden />
                </SmartLink>
                <WhatsAppLink
                  message={format(dict.whatsapp.service, { service: service.title })}
                  className={buttonClass({ variant: "outline", size: "lg" })}
                >
                  <WhatsAppIcon className="size-4" /> {t.enquire}
                </WhatsAppLink>
                <CallLink className="mt-2 flex items-center justify-center gap-2 py-2 text-base text-fg-2 transition-colors hover:text-fg">
                  <Phone className="size-4" aria-hidden /> {siteConfig.phone}
                </CallLink>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      <Packages service={service} />

      <section className="pb-20 sm:pb-28">
        <div className="container-x">
          <SectionHeading title={service.title} highlight={t.galleryHighlight} />
          <GalleryGrid items={photos} showFilters={false} className="mt-12" />
          <SamplePhotoNote className="mt-6" />
        </div>
      </section>

      <EventsSection service={service.slug} />
      <Films service={service.slug} />
      <Process />

      <section className="py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading title={t.moreTitle} highlight={t.moreHighlight} />
          <div className="mt-14">
            <ServicesGrid exclude={service.slug} related swipeOnMobile />
          </div>
        </div>
      </section>

      <CTA />

      <JsonLd data={serviceJsonLd(service, locale)} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.common.home, path: "/" },
          { name: dict.nav.services, path: "/services" },
          { name: service.title, path: `/services/${service.slug}` },
        ])}
      />
    </>
  );
}
