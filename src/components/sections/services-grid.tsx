import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getServices, type Service } from "@/data/services";
import { getI18n } from "@/i18n/server";
import { cn, photo } from "@/lib/utils";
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
  const { locale } = await getI18n();
  const list = getServices(locale)
    .filter((s) => s.slug !== exclude)
    .slice(0, related ? 4 : undefined);

  return (
    <ul
      className={cn(
        swipeOnMobile
          ? "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:overflow-visible sm:px-0"
          : "grid grid-cols-2 gap-3",
        "sm:grid-cols-2 sm:gap-4",
        related ? "lg:grid-cols-4" : "lg:auto-rows-[21rem] lg:grid-cols-12",
      )}
    >
      {list.map((service, i) => {
        const cell = related ? { span: "", sizes: "25vw", lead: false } : layout[i];
        return (
          <li key={service.slug} className={cn(swipeOnMobile && "w-[64%] shrink-0 snap-start sm:w-auto", cell.span)}>
            <ServiceCard
              service={service}
              sizes={`(min-width: 1024px) ${cell.sizes}, (min-width: 640px) 50vw, 66vw`}
              lead={cell.lead}
              className={related ? "aspect-4/5" : cn("aspect-4/5 lg:aspect-auto lg:h-full", "sm:aspect-3/2", i === 7 && "sm:aspect-21/9")}
            />
          </li>
        );
      })}
    </ul>
  );
}

function ServiceCard({
  service,
  sizes,
  lead,
  className,
}: {
  service: Service;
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
      <span className="flex w-full items-end justify-between gap-3 p-4 sm:p-6">
        <span className={cn("t-h3", lead && "lg:text-[2.35rem] lg:ml:text-[1.6rem]")}>{service.title}</span>
        <ArrowRight className="mb-1 size-4.5 max-sm:hidden shrink-0 text-band-accent transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5" aria-hidden />
      </span>
    </SmartLink>
  );
}
