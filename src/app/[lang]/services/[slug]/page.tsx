import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getService, serviceSlugs } from "@/data/services";
import { gallery, type GalleryPhoto } from "@/data/gallery";
import { format, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { formatINR, telLink, unsplash, whatsappLink } from "@/lib/utils";
import { breadcrumbJsonLd, JsonLd, pageMetadata, serviceJsonLd } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { Icon } from "@/components/ui/icon";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { ServicesGrid } from "@/components/sections/services-grid";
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

const shapes: GalleryPhoto["shape"][] = ["wide", "tall", "square", "square", "wide", "tall"];

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { slug } = await params;
  const { locale, dict } = await getI18n();
  const service = getService(locale, slug);
  if (!service) notFound();
  const t = dict.pages.service;

  const photos: GalleryPhoto[] = [service.image, ...service.gallery].map((id, i) => ({
    id,
    alt: gallery.find((g) => g.id === id)?.alt[locale] ?? format(dict.gallery.photoAlt, { title: service.title }),
    category: service.category,
    shape: shapes[i % shapes.length],
  }));

  const heading = "eyebrow";
  const range = ([a, b]: readonly [number, number, ...unknown[]]) =>
    `${a.toLocaleString("en-IN")} – ${b.toLocaleString("en-IN")}`;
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
        eyebrow={t.eyebrow}
        titleAlt={service.titleAlt}
        title={service.title}
        description={service.short}
        image={service.image}
        crumbs={[
          { label: dict.common.home, href: "/" },
          { label: dict.nav.services, href: "/services" },
          { label: service.title },
        ]}
      />

      <section className="py-20 sm:py-28">
        <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <Reveal>
              <p className="font-display text-[1.5rem] leading-[1.45] text-ink/90 sm:text-[1.9rem] sm:leading-snug ml:text-lg ml:leading-loose sm:ml:text-xl">
                {service.description}
              </p>
            </Reveal>

            <Reveal delay={0.05}>
              <h2 className={`${heading} mt-14`}>{dict.facts.title}</h2>
              <dl className="mt-6 grid grid-cols-2 border-t border-l border-line sm:grid-cols-4">
                {glance.map((f) => (
                  <div key={f.label} className="border-r border-b border-line px-4 py-5">
                    <dt className="text-xs text-muted">{f.label}</dt>
                    <dd className="mt-2 font-display text-xl leading-tight text-ink tabular-nums ml:text-base ml:font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={0.1}>
              <h2 className={`${heading} mt-16`}>{t.touches}</h2>
              <ul className="mt-6 grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
                {service.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-4 border-b border-line py-5">
                    <span className="mt-2 size-1.5 shrink-0 rotate-45 bg-gold" aria-hidden />
                    <span className="text-ink/85">{h}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.15}>
              <h2 className={`${heading} mt-14`}>{t.perfectFor}</h2>
              <ul className="mt-6 flex flex-wrap gap-2">
                {service.idealFor.map((x) => (
                  <li key={x} className="rounded-full border border-line-strong/70 bg-paper px-4 py-2 text-sm text-ink/85">
                    {x}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:sticky lg:top-28 lg:self-start">
            <aside className="border border-line bg-paper p-7 sm:p-9">
              <span className="flex size-12 items-center justify-center rounded-full border border-line text-gold-deep">
                <Icon name={service.icon} className="size-5" strokeWidth={1.5} />
              </span>
              <p className="label mt-7 text-muted">{t.packagesFrom}</p>
              <p className="mt-2 font-display text-5xl text-ink tabular-nums ml:text-4xl">
                {format(t.price, { price: formatINR(service.startingFrom) })}
              </p>

              <h2 className="label mt-9 text-gold-deep">{t.included}</h2>
              <ul className="mt-4 space-y-3">
                {service.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-ink/85">
                    <Check className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={2} aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-9 grid gap-3">
                <a
                  href={whatsappLink(format(dict.whatsapp.service, { service: service.title }))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ variant: "whatsapp", size: "lg" })}
                >
                  <WhatsAppIcon className="size-4" /> {t.enquire}
                </a>
                <SmartLink href={`/contact?service=${service.slug}`} className={buttonClass({ variant: "outline", size: "lg" })}>
                  {dict.common.bookConsultation} <ArrowRight className="size-4" />
                </SmartLink>
                <a href={telLink()} className="mt-2 flex items-center justify-center gap-2 text-sm text-muted transition-colors hover:text-ink">
                  <Phone className="size-4" /> {siteConfig.phone}
                </a>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      <Packages service={service} />

      <section className="bg-cream py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow={t.inspiration} title={service.title} highlight={t.galleryHighlight} />
          <GalleryGrid items={photos} showFilters={false} className="mt-14" />
        </div>
      </section>

      <Process />

      <section className="py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow={t.moreEyebrow} title={t.moreTitle} highlight={t.moreHighlight} />
          <div className="mt-14">
            <ServicesGrid exclude={service.slug} limit={4} swipeOnMobile />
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
