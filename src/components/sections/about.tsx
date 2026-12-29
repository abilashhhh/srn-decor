import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getAbout } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { unsplash } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";
import { Reveal } from "@/components/ui/motion";
import { Stats } from "@/components/sections/stats";

export async function About() {
  const { locale, dict } = await getI18n();
  const t = dict.about;
  const about = getAbout(locale);

  return (
    <section id="about" className="scroll-mt-24 py-20 sm:py-28">
      <div className="container-x">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <Reveal className="relative aspect-4/3 overflow-hidden rounded-3xl bg-tint lg:aspect-square">
            <Image
              src={unsplash("1761472606347-bfebc5a3e546", 1200)}
              alt={t.imageAlt}
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </Reveal>
          <Reveal>
            <h2 className="t-h2 text-fg">
              {about.title} {about.highlight}
            </h2>
            {about.paragraphs.map((p) => (
              <p key={p} className="mt-5 max-w-[62ch] text-pretty text-fg-2">
                {p}
              </p>
            ))}
            <SmartLink href="/about" className="link-underline mt-8 inline-flex items-center gap-2 pb-1 font-medium text-brand">
              {t.readStory} <ArrowRight className="size-4" aria-hidden />
            </SmartLink>
          </Reveal>
        </div>
        <Stats className="mt-14 sm:mt-20" />
      </div>
    </section>
  );
}
