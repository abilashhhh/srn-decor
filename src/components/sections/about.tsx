import Image from "next/image";
import { siteConfig } from "@/config/site";
import { getAbout } from "@/data/content";
import { format } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { ArrowRight } from "lucide-react";
import { unsplash } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";
import { Counter, ImageReveal, Parallax, Reveal, WordReveal } from "@/components/ui/motion";

export async function About() {
  const { locale, dict } = await getI18n();
  const t = dict.about;
  const about = getAbout(locale);

  return (
    <section id="about" className="scroll-mt-24 py-24 sm:py-32">
      <div className="container-x grid grid-cols-1 items-center gap-20 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        {/* An arched window onto the work, like a temple doorway */}
        <div className="relative mx-auto w-full max-w-md pb-12 lg:max-w-none lg:pr-10">
          <ImageReveal className="aspect-4/5 rounded-t-full bg-cream">
            <Image
              src={unsplash("1761472606347-bfebc5a3e546", 1100)}
              alt={t.imageAlt}
              fill
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover"
            />
          </ImageReveal>
          <Parallax offset={36} className="absolute bottom-0 -left-3 w-[44%] sm:-left-10">
            <div className="border-[6px] border-ivory bg-ivory shadow-[0_30px_60px_-30px_rgb(27_24_21/0.5)]">
              <div className="relative aspect-square">
                <Image
                  src={unsplash("1789971649652-ae5dfeeaa7b4", 700)}
                  alt={t.imageAlt2}
                  fill
                  sizes="(min-width: 1024px) 18vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </Parallax>
          <Reveal delay={0.3} className="absolute top-12 -right-2 sm:-right-6 lg:right-0">
            <div className="border border-line bg-paper px-6 py-5 text-center">
              <p className="label text-muted">{t.since}</p>
              <p className="mt-2 font-display text-4xl text-gold-deep tabular-nums ml:text-3xl">
                {format(t.sinceYear, { year: siteConfig.foundedYear })}
              </p>
            </div>
          </Reveal>
        </div>

        <div>
          <Reveal>
            <p className="eyebrow">{t.eyebrow}</p>
          </Reveal>
          <h2 className="t-h2 mt-6 text-balance">
            <WordReveal text={about.title} />{" "}
            <WordReveal text={about.highlight} delay={0.2} wordClassName="accent" />
          </h2>
          {about.paragraphs.map((p, i) => (
            <Reveal key={i} delay={0.1 + i * 0.08}>
              <p className="mt-6 text-base leading-relaxed text-pretty text-muted sm:text-lg ml:leading-loose">{p}</p>
            </Reveal>
          ))}

          <dl className="mt-12 grid grid-cols-2 border-t border-line">
            {siteConfig.stats.map((stat, i) => (
              <Reveal
                key={stat.label.en}
                delay={i * 0.08}
                className={`flex flex-col border-b border-line py-6 ${i % 2 === 0 ? "border-r pr-5" : "pl-6"}`}
              >
                <dt className="order-2 mt-1 text-sm text-muted">{stat.label[locale]}</dt>
                <dd className="font-display text-4xl text-ink sm:text-5xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </dd>
              </Reveal>
            ))}
          </dl>
          <Reveal delay={0.2}>
            <SmartLink href="/about" className="link-underline mt-10 inline-flex items-center gap-2 pb-0.5 text-sm font-medium text-ink">
              {t.readStory} <ArrowRight className="size-4" />
            </SmartLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
