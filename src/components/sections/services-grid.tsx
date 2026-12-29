import Image from "next/image";
import { getServices } from "@/data/services";
import { format, otherLocale } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { cn, formatINR, unsplash } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";

/**
 * Service cards: two large ones first, then rows of three. With `related`,
 * a single row of four. Phones get a swipeable row when `swipeOnMobile` is set.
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
          ? "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0"
          : "grid gap-y-10",
        "sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12",
        related ? "lg:grid-cols-4" : "lg:grid-cols-6",
      )}
    >
      {list.map((service, i) => {
        const large = !related && i < 2;
        return (
          <li
            key={service.slug}
            className={cn(swipeOnMobile && "w-[82%] shrink-0 snap-start sm:w-auto", !related && (large ? "lg:col-span-3" : "lg:col-span-2"))}
          >
            <SmartLink href={`/services/${service.slug}`} className="group block rounded-3xl">
              <div className={cn("relative aspect-4/3 overflow-hidden rounded-3xl bg-tint", large && "lg:aspect-16/10")}>
                <Image
                  src={unsplash(service.image, large ? 1300 : 900)}
                  alt=""
                  fill
                  sizes={large ? "(min-width: 640px) 48vw, 82vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 82vw"}
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                />
              </div>
              <h3 className={cn("t-h3 mt-5 text-fg transition-colors group-hover:text-brand", large && "lg:text-[1.85rem] lg:ml:text-[1.45rem]")}>
                {service.title}
              </h3>
              <p lang={otherLocale(locale)} className="mt-0.5 text-[0.9375rem] text-brand">
                {service.titleAlt}
              </p>
              <p className="mt-2 max-w-prose text-pretty text-fg-2">{service.short}</p>
              <p className="mt-2 font-medium text-fg">
                {format(dict.services.from, { price: formatINR(service.startingFrom) })}
              </p>
            </SmartLink>
          </li>
        );
      })}
    </ul>
  );
}
