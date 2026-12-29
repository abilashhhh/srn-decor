import Image from "next/image";
import { getHighlights } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { unsplash } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";

export async function WhyUs() {
  const { locale, dict } = await getI18n();
  const t = dict.whyUs;

  return (
    <section className="bg-tint py-20 sm:py-28">
      <div className="container-x grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div>
          <SectionHeading title={t.title} highlight={t.highlight} description={t.description} />
          <ul className="mt-10 space-y-6">
            {getHighlights(locale).map((item) => (
              <li key={item.title} className="grid grid-cols-[1.75rem_1fr] gap-x-4">
                <Icon name={item.icon} className="mt-0.5 size-6 text-brand" strokeWidth={1.5} />
                <div>
                  <h3 className="font-medium text-fg">{item.title}</h3>
                  <p className="text-fg-2">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Reveal className="relative aspect-4/3 overflow-hidden rounded-3xl bg-hair lg:aspect-4/5">
          <Image
            src={unsplash("1787295779612-b3182bea0a81", 1200)}
            alt={t.imageAlt}
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
          />
        </Reveal>
      </div>
    </section>
  );
}
