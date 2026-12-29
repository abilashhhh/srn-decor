import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getServices, type Service } from "@/data/services";
import { format } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { cn, formatINR, photo } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";

/** Desktop composition for the eight services: one tall lead photo, then mixed widths. */
const layout = [
  { span: "sm:col-span-2 lg:col-span-5 lg:row-span-2", sizes: "42vw", lead: true },
  { span: "lg:col-span-7", sizes: "58vw" },
  { span: "lg:col-span-4", sizes: "34vw" },
  { span: "lg:col-span-3", sizes: "26vw" },
  { span: "lg:col-span-4", sizes: "34vw" },
  { span: "lg:col-span-4", sizes: "34vw" },
  { span: "lg:col-span-4", sizes: "34vw" },
  { span: "sm:col-span-2 lg:col-span-12", sizes: "100vw" },
];

/**
 * Photo-led service cards. Phones get a swipeable row when `swipeOnMobile`
 * is set. With `related`, a single row of four.
 */
export async function ServicesGrid({
  exclude,
  related = false,
  swipeOnMobile = false,
}: {
  exclude?: string;
  related?: boolean;
  swipeOnMobile?: boolean;
}) {
  const { locale, dict } = await getI18n();
  const list = getServices(locale)
    .filter((s) => s.slug !== exclude)
    .slice(0, related ? 4 : undefined);

  return (
    <ul
      className={cn(
        swipeOnMobile
          ? "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:overflow-visible sm:px-0"
          : "grid gap-3",
        "sm:grid-cols-2 sm:gap-4",
        related ? "lg:grid-cols-4" : "lg:auto-rows-[21rem] lg:grid-cols-12",
      )}
    >
      {list.map((service, i) => {
        const cell = related ? { span: "", sizes: "25vw", lead: false } : layout[i];
        return (
          <li key={service.slug} className={cn(swipeOnMobile && "w-[80%] shrink-0 snap-start sm:w-auto", cell.span)}>
            <ServiceCard
              service={service}
              cta={dict.services.exploreOne}
              price={siteConfig.confirmed.prices ? format(dict.services.from, { price: formatINR(service.startingFrom) }) : undefined}
              sizes={`(min-width: 1024px) ${cell.sizes}, (min-width: 640px) 50vw, 82vw`}
              lead={cell.lead}
              className={related ? "aspect-4/5" : cn("aspect-4/5 lg:aspect-auto lg:h-full", i > 0 && "sm:aspect-3/2", i === 7 && "sm:aspect-21/9")}
            />
          </li>
        );
      })}
    </ul>
  );
}

function ServiceCard({
  service,
  cta,
  price,
  sizes,
  lead,
  className,
}: {
  service: Service;
  cta: string;
  price?: string;
  sizes: string;
  lead?: boolean;
  className?: string;
}) {
  return (
    <SmartLink
      href={`/services/${service.slug}`}
      className={cn("group relative isolate flex items-end overflow-hidden rounded-2xl bg-band text-on-band [--focus:var(--gold)]", className)}
    >
      <Image
        src={photo(service.image, 1400)}
        alt=""
        fill
        sizes={sizes}
        className="-z-20 object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-105"
      />
      <span aria-hidden className="shade-b absolute inset-0 -z-10" />
      <span className="block w-full p-5 sm:p-6">
        <span className={cn("t-h3 block", lead && "lg:text-[2.35rem] lg:ml:text-[1.6rem]")}>{service.title}</span>
        <span className="mt-1.5 block max-w-md text-[0.9375rem] leading-relaxed text-on-band/90 lg:line-clamp-2">{service.short}</span>
        {price && <span className="mt-1.5 block text-[0.9375rem] font-semibold">{price}</span>}
        <span className="relative mt-4 flex items-center gap-2 pt-3 text-sm font-semibold text-band-accent">
          {/* A gold line draws across on hover */}
          <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-on-band/25" />
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-band-accent transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
          />
          {cta}
          <ArrowRight className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5" aria-hidden />
        </span>
      </span>
    </SmartLink>
  );
}
