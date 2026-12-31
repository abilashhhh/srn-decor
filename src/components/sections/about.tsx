import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getAbout } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { photo } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";
import { Reveal } from "@/components/ui/motion";
import { Stats } from "@/components/sections/stats";

/** The introduction: an arched photograph with two smaller ones layered against it. */
export async function About() {
  const { locale, dict } = await getI18n();
  const t = dict.about;
  const about = getAbout(locale);

  return (
    <section id="about" className="scroll-mt-20 overflow-hidden py-20 sm:py-28">
      <div className="container-x">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          <Reveal className="relative mx-auto w-full max-w-xl pr-[18%] pb-[16%] lg:mx-0">
            <div aria-hidden className="pookalam absolute -top-16 -left-24 -z-10 size-96 text-gold opacity-35" />
            <div className="arch relative aspect-3/4 overflow-hidden bg-hair">
              <Image
                src={photo("/gallery/couple-walk.jpg", 1200)}
                alt={t.imageAlt}
                fill
                sizes="(min-width: 1024px) 38vw, 82vw"
                className="object-cover object-[60%_30%]"
              />
            </div>
            <div className="absolute right-0 bottom-0 aspect-4/5 w-[42%] overflow-hidden rounded-2xl border-8 border-page bg-hair">
              <Image src={photo("/gallery/rose-side.jpg", 700)} alt={dict.whyUs.imageAlt} fill sizes="(min-width: 1024px) 18vw, 40vw" className="object-cover object-[72%_50%]" />
            </div>
            <div className="absolute top-[16%] right-0 aspect-square w-[27%] overflow-hidden rounded-full border-8 border-page bg-hair">
              <Image src={photo("/gallery/lantern-garden.jpg", 500)} alt="" fill sizes="(min-width: 1024px) 12vw, 26vw" className="object-cover object-[82%_60%]" />
            </div>
          </Reveal>
          <Reveal>
            <h2 className="t-h2 text-fg">
              {about.title} {about.highlight}
            </h2>
            <p className="t-quote mt-6 text-gold-ink">{about.lead}</p>
            {about.paragraphs.map((p) => (
              <p key={p} className="mt-5 max-w-[60ch] text-pretty text-fg-2">
                {p}
              </p>
            ))}
            <SmartLink href="/about" className="group mt-8 inline-flex items-center gap-2 border-b border-gold pb-1 font-semibold text-fg">
              {t.readStory}
              <ArrowRight className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5" aria-hidden />
            </SmartLink>
          </Reveal>
        </div>
        <Stats className="mt-14 sm:mt-20" />
      </div>
    </section>
  );
}
