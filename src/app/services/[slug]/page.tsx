import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Phone, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getService, services } from "@/data/services";
import { gallery, type GalleryItem } from "@/data/gallery";
import { formatINR, telLink, unsplash, whatsappLink } from "@/lib/utils";
import { breadcrumbJsonLd, JsonLd, serviceJsonLd } from "@/lib/seo";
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

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  const title = `${service.title} in Palakkad`;
  return {
    title,
    description: service.short,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description: service.short,
      images: [{ url: unsplash(service.image, 1200, 630), width: 1200, height: 630, alt: service.title }],
    },
  };
}

const shapes: GalleryItem["shape"][] = ["wide", "tall", "square", "square", "wide", "tall"];

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const photos: GalleryItem[] = [service.image, ...service.gallery].map((id, i) => ({
    id,
    alt: gallery.find((g) => g.id === id)?.alt ?? `${service.title} décor`,
    category: service.category,
    shape: shapes[i % shapes.length],
  }));

  const whatsappText = `Hello SRN Decorations! I'm interested in your ${service.title} service. Could you share details and availability?`;

  return (
    <>
      <PageHeader
        eyebrow="Our services"
        titleMl={service.titleMl}
        title={service.title}
        description={service.short}
        image={service.image}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: service.title },
        ]}
      />

      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div>
            <Reveal>
              <p className="font-display text-2xl leading-relaxed text-ivory/90 sm:text-3xl">{service.description}</p>
            </Reveal>

            <Reveal delay={0.1}>
              <h2 className="mt-14 text-xs font-semibold tracking-[0.3em] text-gold-300 uppercase">Signature touches</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {service.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-ink-2/70 p-5">
                    <Sparkles className="mt-0.5 size-5 shrink-0 text-gold-300" aria-hidden />
                    <span className="text-sand">{h}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.15}>
              <h2 className="mt-14 text-xs font-semibold tracking-[0.3em] text-gold-300 uppercase">Perfect for</h2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {service.idealFor.map((x) => (
                  <li key={x} className="rounded-full border border-gold-400/25 bg-gold-400/5 px-4 py-2 text-sm text-gold-100">
                    {x}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:sticky lg:top-28 lg:self-start">
            <aside className="relative overflow-hidden rounded-[2rem] border border-gold-400/30 bg-linear-to-b from-ink-3 to-ink-2 p-7 sm:p-9">
              <div aria-hidden className="absolute -top-20 -right-20 size-56 rounded-full bg-gold-400/20 blur-3xl" />
              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-gradient-gold text-ink">
                <Icon name={service.icon} className="size-5" />
              </span>
              <p className="relative mt-6 text-xs tracking-[0.25em] text-stone uppercase">Packages from</p>
              <p className="relative mt-1 font-display text-5xl text-gradient-gold">{formatINR(service.startingFrom)}</p>

              <h2 className="relative mt-8 text-xs font-semibold tracking-[0.25em] text-gold-300 uppercase">
                What&apos;s included
              </h2>
              <ul className="relative mt-4 space-y-3">
                {service.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-sand">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-gold-400/15 text-gold-200">
                      <Check className="size-3" strokeWidth={3} aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="relative mt-8 grid gap-3">
                <a
                  href={whatsappLink(whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ variant: "whatsapp", size: "lg" })}
                >
                  <WhatsAppIcon className="size-5" /> Enquire on WhatsApp
                </a>
                <SmartLink
                  href={`/contact?service=${service.slug}`}
                  className={buttonClass({ variant: "outline", size: "lg" })}
                >
                  Book a consultation <ArrowRight className="size-4" />
                </SmartLink>
                <a href={telLink()} className="mt-1 flex items-center justify-center gap-2 text-sm text-sand hover:text-gold-200">
                  <Phone className="size-4" /> {siteConfig.phone}
                </a>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Inspiration" title={service.title} highlight="gallery." />
          <GalleryGrid items={photos} showFilters={false} className="mt-14" />
        </div>
      </section>

      <Process />

      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Explore more" title="Other ways we" highlight="celebrate with you." />
          <div className="mt-14">
            <ServicesGrid exclude={service.slug} limit={4} />
          </div>
        </div>
      </section>

      <CTA />

      <JsonLd data={serviceJsonLd(service)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${service.slug}` },
        ])}
      />
    </>
  );
}
