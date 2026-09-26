import type { Metadata } from "next";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { getAbout, getValues } from "@/data/content";
import { format, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { unsplash } from "@/lib/utils";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { Counter, ImageReveal, Parallax, Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { Process } from "@/components/sections/process";
import { Testimonials } from "@/components/sections/testimonials";
import { CTA } from "@/components/sections/cta";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata({ locale: lang, path: "/about", ...getDictionary(lang).meta.about });
}

// TODO: replace with photos of your own team and store.
const studio = ["1789971649652-ae5dfeeaa7b4", "1577083753695-e010191bacb5", "1459749411175-04bf5292ceea"];

export default async function AboutPage() {
  const { locale, dict } = await getI18n();
  const t = dict.aboutPage;
  const about = getAbout(locale);

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        title={about.title}
        highlight={about.highlight}
        description={format(t.description, { year: siteConfig.foundedYear })}
        image="1787295779632-0d3689d03b0a"
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.about }]}
      />

      {/* Story */}
      <section className="py-24 sm:py-32">
        <div className="container-x grid grid-cols-1 gap-16 lg:grid-cols-[1.2fr_1fr] lg:gap-24">
          <div>
            <Reveal>
              <p className="eyebrow">{dict.about.eyebrow}</p>
            </Reveal>
            <Reveal delay={0.05}>
              <p className="mt-8 font-display text-[1.9rem] leading-snug text-ink sm:text-[2.4rem] ml:text-2xl ml:leading-relaxed ml:font-medium sm:ml:text-[1.7rem]">
                {about.lead}
              </p>
            </Reveal>
            <div className="kasavu mt-10 w-20 text-gold" aria-hidden />
            <div className="mt-10 grid gap-8 text-base leading-relaxed text-muted sm:grid-cols-2 ml:leading-loose">
              {[...about.paragraphs, about.crew].map((p, i) => (
                <Reveal key={i} delay={0.08 * i} className={i === 2 ? "sm:col-span-2" : ""}>
                  {/* A drop cap suits Latin letters only; Malayalam clusters would be split. */}
                  <p className={i === 0 && locale === "en" ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.2rem] first-letter:leading-[0.85] first-letter:text-gold-deep" : ""}>
                    {p}
                  </p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.2}>
              <p className="mt-10 font-display text-xl text-ink italic ml:not-italic">{t.signature}</p>
            </Reveal>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <ImageReveal className="aspect-3/4 rounded-t-full bg-cream">
              <Image src={unsplash("1756190564669-215843660e93", 1100)} alt="" fill sizes="(min-width: 1024px) 38vw, 90vw" className="object-cover" />
            </ImageReveal>
            <p lang="ml" className="mt-6 text-center font-display text-lg text-gold-deep">
              {siteConfig.taglineMl}
            </p>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="bg-ink py-20 text-ivory sm:py-24">
        <div className="container-x">
          <p className="eyebrow [--eyebrow:var(--color-gold-soft)]">{t.numbersEyebrow}</p>
          <dl className="mt-10 grid grid-cols-2 gap-px bg-ivory/10 lg:grid-cols-4">
            {siteConfig.stats.map((stat) => (
              <div key={stat.label.en} className="flex flex-col bg-ink py-6 pr-6 sm:py-8">
                <dt className="order-2 mt-2 text-sm text-sand">{stat.label[locale]}</dt>
                <dd className="font-display text-5xl text-ivory sm:text-6xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading align="left" eyebrow={t.valuesEyebrow} title={t.valuesTitle} highlight={t.valuesHighlight} />
          <ol className="mt-14 grid gap-x-16 border-t border-line md:grid-cols-2">
            {getValues(locale).map((v, i) => (
              <li key={v.title} className="border-b border-line">
                <Reveal delay={(i % 2) * 0.08} className="grid grid-cols-[3rem_1fr] gap-4 py-9">
                  <span className="font-display text-2xl text-gold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="t-h3 text-ink">{v.title}</h3>
                    <p className="mt-3 leading-relaxed text-muted ml:leading-loose">{v.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Behind the scenes */}
      <section className="bg-cream py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading eyebrow={t.studioEyebrow} title={t.studioTitle} highlight={t.studioHighlight} />
          <ul className="mt-14 grid gap-6 sm:grid-cols-3">
            {studio.map((id, i) => (
              <li key={id} className={i === 1 ? "sm:mt-16" : ""}>
                <Parallax offset={i === 1 ? -20 : 20}>
                  <ImageReveal delay={i * 0.1} className="aspect-4/5 bg-ivory">
                    <Image src={unsplash(id, 800)} alt="" fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover" />
                  </ImageReveal>
                  <p className="mt-4 font-display text-lg text-ink italic ml:text-base ml:not-italic">{t.studio[i]}</p>
                </Parallax>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Process />
      <Testimonials />
      <CTA />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.common.home, path: "/" },
          { name: dict.nav.about, path: "/about" },
        ])}
      />
    </>
  );
}
