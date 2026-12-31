import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEvents, hasEvents } from "@/data/events";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { EventCards } from "@/components/sections/events-list";
import { CTA } from "@/components/sections/cta";

export async function generateMetadata({ params }: PageProps<"/[lang]/events">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang) || !hasEvents) return {};
  return pageMetadata({ locale: lang, path: "/events", ...getDictionary(lang).meta.events });
}

export default async function EventsPage() {
  const { locale, dict } = await getI18n();
  const [latest] = getEvents(locale);
  if (!latest) notFound(); // no events added yet: see data/events.ts
  const t = dict.pages.events;

  return (
    <>
      <PageHeader
        title={t.title}
        highlight={t.highlight}
        description={t.description}
        image={latest.cover}
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.events }]}
      />
      <section className="py-14 sm:py-28">
        <div className="container-x">
          <EventCards />
        </div>
      </section>
      <CTA />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.common.home, path: "/" },
          { name: dict.nav.events, path: "/events" },
        ])}
      />
    </>
  );
}
