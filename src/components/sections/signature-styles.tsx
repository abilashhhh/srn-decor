import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getStyles, type DecorStyle } from "@/data/styles";
import { getI18n } from "@/i18n/server";
import { cn, photo } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";
import { Reveal } from "@/components/ui/motion";

/** The four styles as an editorial spread: one full-width photograph, then three of different shapes. */
export async function SignatureStyles() {
  const { locale, dict } = await getI18n();
  const t = dict.styles;
  const [kerala, royal, garden, minimal] = getStyles(locale);

  return (
    <section id="styles" className="scroll-mt-20 bg-tint">
      <div className="container-x pt-14 pb-7 sm:pb-12 sm:pt-28">
        <SectionHeading title={t.title} highlight={t.highlight} />
      </div>

      <SmartLink
        href={`/design-your-stage?style=${kerala.id}`}
        className="group relative isolate flex min-h-[22rem] sm:min-h-[30rem] items-end overflow-hidden bg-band text-on-band [--focus:var(--gold)] lg:min-h-[38rem]"
      >
        <Image
          src={photo(kerala.image, 2200)}
          alt=""
          fill
          sizes="100vw"
          className="-z-20 object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.03]"
        />
        <span aria-hidden className="shade-b absolute inset-0 -z-10" />
        <span className="container-x flex flex-col gap-3 pb-6 sm:pb-10 sm:flex-row sm:items-end sm:justify-between lg:pb-14">
          <span className="t-h1">{kerala.name}</span>
          <Explore palette={kerala.palette} className="text-band-accent" />
        </span>
      </SmartLink>

      <ul className="container-x grid grid-cols-2 gap-x-3 gap-y-8 pt-3 pb-14 sm:gap-x-6 sm:gap-y-12 sm:pt-6 sm:pb-28 lg:grid-cols-12 lg:gap-x-8">
        <StyleCard style={royal} ratio="aspect-3/4" className="lg:col-span-4" sizes="32vw" />
        <StyleCard style={garden} ratio="aspect-3/4 lg:aspect-4/3" className="lg:col-span-5 lg:mt-28" sizes="40vw" />
        <StyleCard style={minimal} ratio="aspect-3/2 lg:aspect-2/3" className="col-span-2 lg:col-span-3 lg:mt-10" sizes="25vw" />
      </ul>
    </section>
  );
}

function StyleCard({
  style,
  ratio,
  sizes,
  className,
}: {
  style: DecorStyle;
  ratio: string;
  sizes: string;
  className?: string;
}) {
  return (
    <li className={className}>
      <Reveal>
        <SmartLink href={`/design-your-stage?style=${style.id}`} className="group block rounded-2xl">
          <span className={cn("relative block overflow-hidden rounded-2xl bg-hair", ratio)}>
            <Image
              src={photo(style.image, 1100)}
              alt=""
              fill
              sizes={`(min-width: 1024px) ${sizes}, (min-width: 640px) 48vw, 92vw`}
              className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-105"
              style={{ objectPosition: style.position }}
            />
          </span>
          <span className="t-h3 mt-3 block text-fg">{style.name}</span>
          <Explore palette={style.palette} className="mt-2 text-gold-ink" />
        </SmartLink>
      </Reveal>
    </li>
  );
}

function Explore({ palette, className }: { palette: string[]; className?: string }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <span className="flex gap-1.5" aria-hidden>
        {palette.map((c) => (
          <span key={c} className="size-4 rounded-full ring-1 ring-current/50" style={{ background: c }} />
        ))}
      </span>
      <ArrowRight className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5" aria-hidden />
    </span>
  );
}
