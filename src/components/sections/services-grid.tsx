import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/data/services";
import { formatINR, unsplash } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Reveal, TiltCard } from "@/components/ui/motion";

export function ServicesGrid({ exclude, limit }: { exclude?: string; limit?: number }) {
  const list = services.filter((s) => s.slug !== exclude).slice(0, limit);

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {list.map((service, i) => (
        <Reveal key={service.slug} delay={(i % 4) * 0.08}>
          <TiltCard className="h-full rounded-[1.75rem]">
            <Link
              href={`/services/${service.slug}`}
              data-cursor="View"
              className="relative flex h-[26rem] flex-col justify-end overflow-hidden rounded-[1.75rem] border border-white/10 bg-ink-3 p-6"
            >
              <Image
                src={unsplash(service.image, 900)}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover opacity-70 transition-all duration-700 ease-out group-hover:scale-110 group-hover:opacity-50"
              />
              <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/70 to-transparent" />

              <div className="absolute top-5 right-5 left-5 flex items-start justify-between">
                <span className="flex size-12 items-center justify-center rounded-2xl glass text-gold-200 transition-transform duration-500 group-hover:rotate-[-8deg]">
                  <Icon name={service.icon} className="size-5" />
                </span>
                <span className="flex size-10 translate-x-2 -translate-y-2 items-center justify-center rounded-full bg-gradient-gold text-ink opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowUpRight className="size-4" />
                </span>
              </div>

              <div className="relative">
                <p lang="ml" className="font-malayalam text-xs text-gold-300/80">
                  {service.titleMl}
                </p>
                <h3 className="mt-1 font-display text-3xl leading-tight font-medium text-ivory">{service.title}</h3>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-sand/75">{service.short}</p>
                <p className="mt-4 text-xs tracking-wider text-stone uppercase">
                  From <span className="text-sm font-semibold text-gold-200">{formatINR(service.startingFrom)}</span>
                </p>
              </div>
            </Link>
          </TiltCard>
        </Reveal>
      ))}
    </div>
  );
}
