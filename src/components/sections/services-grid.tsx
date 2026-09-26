import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getServices } from "@/data/services";
import { format, otherLocale } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { cn, formatINR, unsplash } from "@/lib/utils";
import { Reveal } from "@/components/ui/motion";
import { SmartLink } from "@/components/ui/smart-link";

/**
 * Service cards. With `swipeOnMobile`, phones get a horizontal,
 * swipeable row instead of a long single column.
 */
export async function ServicesGrid({
  exclude,
  limit,
  swipeOnMobile = false,
}: {
  exclude?: string;
  limit?: number;
  swipeOnMobile?: boolean;
}) {
  const { locale, dict } = await getI18n();
  const list = getServices(locale)
    .filter((s) => s.slug !== exclude)
    .slice(0, limit);

  return (
    <ul
      className={cn(
        swipeOnMobile
          ? "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:gap-x-6 sm:gap-y-14 sm:overflow-visible sm:px-0 sm:pb-0"
          : "grid gap-x-6 gap-y-14",
        "sm:grid-cols-2 lg:grid-cols-4",
      )}
    >
      {list.map((service, i) => (
        <li key={service.slug} className={cn(swipeOnMobile && "w-[80%] shrink-0 snap-start sm:w-auto")}>
          <Reveal delay={(i % 4) * 0.08} className="h-full">
            <SmartLink href={`/services/${service.slug}`} className="group block">
              <div className="relative aspect-4/5 overflow-hidden bg-cream">
                <Image
                  src={unsplash(service.image, 900)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 80vw"
                  className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.06]"
                />
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p lang={otherLocale(locale)} className="text-[0.8rem] text-gold-deep ml:text-sm">
                    {service.titleAlt}
                  </p>
                  <h3 className="t-h3 mt-1 text-ink">{service.title}</h3>
                </div>
                <span className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory">
                  <ArrowUpRight className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted ml:leading-relaxed">{service.short}</p>
              <p className="mt-4 text-sm font-medium text-ink">
                {format(dict.services.from, { price: formatINR(service.startingFrom) })}
              </p>
            </SmartLink>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
