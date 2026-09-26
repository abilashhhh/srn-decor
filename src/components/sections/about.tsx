import Image from "next/image";
import { siteConfig } from "@/config/site";
import { aboutCopy } from "@/data/content";
import { unsplash } from "@/lib/utils";
import { Counter, Reveal } from "@/components/ui/motion";
import { Eyebrow } from "@/components/ui/section-heading";
import { Parallax } from "@/components/sections/parallax";

export function About() {
  return (
    <section id="about" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
        {/* Image collage */}
        <div className="relative mx-auto aspect-[4/5] w-full max-w-lg">
          <Parallax offset={40} className="absolute top-0 left-0 h-[78%] w-[72%]">
            <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-white/10">
              <Image
                src={unsplash("1761472606347-bfebc5a3e546", 1000)}
                alt="Ornate stage with chandeliers decorated for a wedding"
                fill
                sizes="(min-width: 1024px) 30vw, 70vw"
                className="object-cover"
              />
            </div>
          </Parallax>
          <Parallax offset={-50} className="absolute right-0 bottom-0 h-[55%] w-[55%]">
            <div className="relative h-full w-full overflow-hidden rounded-[2rem] border-4 border-ink shadow-2xl">
              <Image
                src={unsplash("1789971649652-ae5dfeeaa7b4", 800)}
                alt="Marigold and jasmine garlands"
                fill
                sizes="(min-width: 1024px) 25vw, 55vw"
                className="object-cover"
              />
            </div>
          </Parallax>
          <Reveal delay={0.3} className="absolute top-[58%] -left-2 sm:-left-8">
            <div className="glass animate-float rounded-2xl px-5 py-4 shadow-2xl">
              <p className="text-xs tracking-wider text-sand uppercase">Celebrating since</p>
              <p className="mt-1 font-display text-4xl leading-none text-gradient-gold">{siteConfig.foundedYear}</p>
            </div>
          </Reveal>
          <div
            aria-hidden
            className="absolute -top-8 left-[52%] -z-10 size-40 animate-spin-slow rounded-full border border-dashed border-gold-400/40"
          />
        </div>

        {/* Story */}
        <div>
          <Reveal>
            <Eyebrow>Our story</Eyebrow>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] font-medium text-balance sm:text-5xl lg:text-6xl">
              {aboutCopy.heading.split(".")[0]}.{" "}
              <span className="text-gradient-gold italic">{aboutCopy.heading.split(".").slice(1).join(".").trim()}</span>
            </h2>
          </Reveal>
          {aboutCopy.paragraphs.map((p, i) => (
            <Reveal key={i} delay={0.1 + i * 0.08}>
              <p className="mt-6 text-base leading-relaxed text-pretty text-sand/80 sm:text-lg">{p}</p>
            </Reveal>
          ))}

          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10">
            {siteConfig.stats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.08} className="flex flex-col bg-ink-2 p-6 sm:p-7">
                <dt className="order-2 mt-2 text-xs tracking-wider text-stone uppercase">{stat.label}</dt>
                <dd className="font-display text-4xl text-ivory sm:text-5xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
