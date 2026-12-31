import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { events, getEvents } from "@/data/events";
import { getService } from "@/data/services";
import { getStyles } from "@/data/styles";
import type { GalleryPhoto } from "@/data/gallery";
import { format, isLocale } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { formatDate } from "@/lib/enquiry";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { CTA } from "@/components/sections/cta";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/events/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const event = getEvents(lang).find((e) => e.slug === slug);
  if (!event) return {};
  return pageMetadata({ locale: lang, path: `/events/${slug}`, title: `${event.name}, ${event.place}`, description: event.summary });
}

export default async function EventPage({ params }: PageProps<"/[lang]/events/[slug]">) {
  const { slug } = await params;
  const { locale, dict } = await getI18n();
  const event = getEvents(locale).find((e) => e.slug === slug);
  if (!event) notFound();
  const t = dict.events;
  const service = getService(locale, event.service);
  const style = getStyles(locale).find((s) => s.id === event.style)!;

  const photos: GalleryPhoto[] = event.photos.map((p) => ({ id: p.src, alt: p.alt, ratio: p.ratio, category: service?.category ?? "other" }));
  const facts = [
    [t.place, event.place],
    [t.date, formatDate(event.date, locale)],
    [t.guests, event.guests.toLocaleString("en-IN")],
    [t.style, style.name],
  ];
  const planHref = `/contact?${new URLSearchParams({ service: event.service, guests: String(event.guests), message: format(t.prefill, { name: event.name }) })}`;

  return (
    <>
      <PageHeader
        title={event.name}
        description={event.summary}
        image={event.cover}
        crumbs={[
          { label: dict.common.home, href: "/" },
          { label: dict.nav.events, href: "/events" },
          { label: event.name },
        ]}
      />
      <section className="py-10 sm:py-24">
        <div className="container-x">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-6 border-b border-hair pb-10 lg:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-fg-2">{k}</dt>
                <dd className="t-h3 mt-1 text-fg">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-10 py-14 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
            <div>
              <h2 className="t-h2 text-fg">{t.what}</h2>
              <SmartLink href={planHref} className={buttonClass({ size: "lg", className: "mt-8" })}>
                {t.plan} <ArrowRight className="size-4" aria-hidden />
              </SmartLink>
              {service && (
                <p className="mt-5">
                  <SmartLink href={`/services/${service.slug}`} className="link-underline pb-0.5 font-semibold text-gold-ink">
                    {service.title}
                  </SmartLink>
                </p>
              )}
            </div>
            <ul className="border-t border-hair">
              {event.work.map((w) => (
                <li key={w} className="flex gap-4 border-b border-hair py-4 text-fg">
                  <Check className="mt-1 size-4.5 shrink-0 text-gold-ink" strokeWidth={1.75} aria-hidden />
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <h2 className="sr-only">{t.photos}</h2>
          <GalleryGrid items={photos} showFilters={false} />
        </div>
      </section>
      <CTA />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.common.home, path: "/" },
          { name: dict.nav.events, path: "/events" },
          { name: event.name, path: `/events/${event.slug}` },
        ])}
      />
    </>
  );
}
