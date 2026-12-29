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
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { Stats } from "@/components/sections/stats";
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
       
        title={about.title}
        highlight={about.highlight}
        description={format(t.description, { year: siteConfig.foundedYear })}
        image="1787295779632-0d3689d03b0a"
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.about }]}
      />

      {/* Story */}
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
            <div>
              <p className="t-h2 text-fg">{about.lead}</p>
              {[...about.paragraphs, about.crew].map((p) => (
                <p key={p} className="mt-6 max-w-[65ch] text-pretty text-fg-2">
                  {p}
                </p>
              ))}
              <p className="mt-8 font-display text-xl text-fg">{t.signature}</p>
            </div>
            <Reveal className="relative aspect-4/5 overflow-hidden rounded-3xl bg-tint">
              <Image
                src={unsplash("1756190564669-215843660e93", 1100)}
                alt=""
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </Reveal>
          </div>
          <Stats className="mt-14 sm:mt-20" />
        </div>
      </section>

      {/* Values */}
      <section className="bg-tint py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading title={t.valuesTitle} highlight={t.valuesHighlight} />
          <ul className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
            {getValues(locale).map((v) => (
              <li key={v.title}>
                <h3 className="t-h3 text-fg">{v.title}</h3>
                <p className="mt-2 max-w-prose text-fg-2">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Behind the scenes */}
      <section className="pt-20 sm:pt-28">
        <div className="container-x">
          <SectionHeading title={t.studioTitle} highlight={t.studioHighlight} />
          <ul className="mt-12 grid gap-x-6 gap-y-8 sm:grid-cols-3">
            {studio.map((id, i) => (
              <li key={id}>
                <Reveal delay={i * 0.08}>
                  <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-tint sm:aspect-4/5">
                    <Image src={unsplash(id, 800)} alt="" fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover" />
                  </div>
                  <p className="mt-4 text-fg">{t.studio[i]}</p>
                </Reveal>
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
