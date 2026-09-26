import Image from "next/image";
import { getHighlights } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { unsplash } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { ImageReveal, Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";

export async function WhyUs() {
  const { locale, dict } = await getI18n();
  const t = dict.whyUs;

  return (
    <section className="py-24 sm:py-32">
      <div className="container-x grid grid-cols-1 gap-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading align="left" eyebrow={t.eyebrow} title={t.title} highlight={t.highlight} description={t.description} />
          <ImageReveal className="mt-12 aspect-4/3 bg-cream">
            <Image
              src={unsplash("1787295779612-b3182bea0a81", 1200)}
              alt={t.imageAlt}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </ImageReveal>
        </div>

        <ol className="border-t border-line lg:mt-28">
          {getHighlights(locale).map((item, i) => (
            <li key={item.title} className="border-b border-line">
              <Reveal
                delay={i * 0.05}
                y={16}
                className="grid grid-cols-[2.75rem_1fr] gap-x-4 py-8 sm:grid-cols-[3.5rem_3.5rem_1fr] sm:gap-x-6 sm:py-10"
              >
                <span className="font-display text-2xl leading-none text-gold tabular-nums sm:pt-3">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="hidden size-12 items-center justify-center rounded-full border border-line text-gold-deep sm:flex">
                  <Icon name={item.icon} className="size-5" strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="t-h3 text-ink">{item.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted ml:leading-loose">{item.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
