import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getEvents } from "@/data/events";
import { getI18n } from "@/i18n/server";
import { formatDate } from "@/lib/enquiry";
import { cn, photo } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";

/** Cards for real events; wide and narrow in turn. */
export async function EventCards({ service, limit, exclude }: { service?: string; limit?: number; exclude?: string }) {
  const { locale, dict } = await getI18n();
  const events = getEvents(locale, service)
    .filter((e) => e.slug !== exclude)
    .slice(0, limit);

  return (
    <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
      {events.map((e, i) => {
        const wide = i % 4 === 0 || i % 4 === 3;
        return (
          <li key={e.slug} className={wide ? "lg:col-span-7" : "lg:col-span-5"}>
            <SmartLink href={`/events/${e.slug}`} className="group block rounded-2xl">
              <span className={cn("relative block aspect-4/3 overflow-hidden rounded-2xl bg-hair lg:aspect-auto lg:h-[26rem]")}>
                <Image src={photo(e.cover, 1400)} alt="" fill sizes="(min-width: 1024px) 55vw, (min-width: 640px) 48vw, 100vw" className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-105" />
              </span>
              <span className="t-h3 mt-5 block text-fg">{e.name}</span>
              <span className="mt-1 block text-fg-2">
                {e.place}, {formatDate(e.date, locale)}
              </span>
              <span className="mt-3 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-gold-ink">
                {dict.events.view}
                <ArrowRight className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5" aria-hidden />
              </span>
            </SmartLink>
          </li>
        );
      })}
    </ul>
  );
}

/** A section of recent events. Hidden while there are none (for this service). */
export async function EventsSection({ service }: { service?: string }) {
  const { locale, dict } = await getI18n();
  if (getEvents(locale, service).length === 0) return null;
  const t = dict.events;
  return (
    <section className="py-14 sm:py-28">
      <div className="container-x">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading title={t.title} highlight={t.highlight} />
          <SmartLink href="/events" className="link-underline shrink-0 pb-1 font-semibold text-gold-ink">
            {t.viewAll}
          </SmartLink>
        </div>
        <div className="mt-12">
          <EventCards service={service} limit={4} />
        </div>
      </div>
    </section>
  );
}
