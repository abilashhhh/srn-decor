import Image from "next/image";
import { highlights } from "@/data/content";
import { cn, unsplash } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";

export function WhyUs() {
  const [first, ...rest] = highlights;

  return (
    <section className="relative py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading
          eyebrow="Why SRN"
          title="Tradition and technique,"
          highlight="in perfect harmony."
          description="We bring together Kerala's heritage, modern design and a crew that sweats the details — so you can enjoy your day."
        />

        <div className="mt-16 grid auto-rows-[minmax(13rem,auto)] gap-4 md:grid-cols-3">
          <Reveal className="md:row-span-2">
            <article className="group relative flex h-full min-h-[26rem] flex-col justify-end overflow-hidden rounded-[1.75rem] border border-white/10 p-8">
              <Image
                src={unsplash("1787295779612-b3182bea0a81", 1100)}
                alt="Women in Kerala kasavu sarees arranging flowers"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/60 to-transparent" />
              <div className="relative">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-gold text-ink">
                  <Icon name={first.icon} className="size-5" />
                </span>
                <h3 className="mt-5 font-display text-3xl text-ivory">{first.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-sand/80">{first.text}</p>
              </div>
            </article>
          </Reveal>

          {rest.map((item, i) => (
            <Reveal key={item.title} delay={0.08 * (i + 1)}>
              <article
                className={cn(
                  "group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/10 bg-ink-2 p-7 transition-colors duration-500 hover:border-gold-400/40",
                )}
              >
                <div
                  aria-hidden
                  className="absolute -top-20 -right-20 size-48 rounded-full bg-gold-400/10 blur-3xl transition-all duration-700 group-hover:bg-gold-400/25"
                />
                <span className="relative flex size-12 items-center justify-center rounded-2xl border border-gold-400/30 text-gold-200 transition-colors duration-500 group-hover:bg-gold-400/15">
                  <Icon name={item.icon} className="size-5" />
                </span>
                <div className="relative mt-8">
                  <h3 className="font-display text-2xl text-ivory">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-sand/75">{item.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
