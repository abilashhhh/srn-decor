import type { Metadata } from "next";
import Image from "next/image";
import { getAbout, getValues } from "@/data/content";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { photo } from "@/lib/utils";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { PageHeader, SamplePhotoNote } from "@/components/ui/page-header";
import { LogoMark } from "@/components/ui/logo";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { Stats } from "@/components/sections/stats";
import { Testimonials } from "@/components/sections/testimonials";
import { CTA } from "@/components/sections/cta";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata({ locale: lang, path: "/about", ...getDictionary(lang).meta.about });
}

// TODO: the lamps are a sample; replace with photos of your own team and store.
const studio = ["/gallery/rose-stage.jpg", "1577083753695-e010191bacb5", "/gallery/radha-krishna.jpg"];

export default async function AboutPage() {
  const { locale, dict } = await getI18n();
  const t = dict.aboutPage;
  const about = getAbout(locale);

  return (
    <>
      <PageHeader
        title={about.title}
        highlight={about.highlight}
        image="/gallery/bronze-pillars.jpg"
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.about }]}
      />

      {/* Story */}
      <section className="py-14 sm:py-28">
        <div className="container-x">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
            <div>
              <p className="t-h2 text-fg">{about.lead}</p>
              <LogoMark className="mt-7 size-20 sm:mt-10 sm:size-28" />
            </div>
            <Reveal className="arch relative aspect-3/4 overflow-hidden bg-hair">
              <Image
                src={photo("/gallery/panthal-aisle.jpg", 1100)}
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
      <section className="bg-tint py-14 sm:py-28">
        <div className="container-x">
          <SectionHeading title={t.valuesTitle} highlight={t.valuesHighlight} />
          <ul className="mt-7 grid gap-x-16 gap-y-5 sm:mt-12 sm:gap-y-8 md:grid-cols-2">
            {getValues(locale).map((v) => (
              <li key={v} className="t-h3 border-t border-gold/60 pt-4 text-fg">
                {v}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Behind the scenes */}
      <section className="py-14 sm:py-28">
        <div className="container-x">
          <SectionHeading title={t.studioTitle} highlight={t.studioHighlight} />
          <ul className="mt-7 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-12 sm:grid-cols-3 sm:gap-x-6">
            {studio.map((id, i) => (
              <li key={id} className="max-sm:first:col-span-2">
                <Reveal delay={i * 0.08}>
                  <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-hair sm:aspect-4/5">
                    <Image src={photo(id, 800)} alt="" fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover" />
                  </div>
                  <p className="mt-2 text-sm text-fg sm:mt-4 sm:text-base">{t.studio[i]}</p>
                </Reveal>
              </li>
            ))}
          </ul>
          <SamplePhotoNote images={studio} className="mt-8" />
        </div>
      </section>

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
