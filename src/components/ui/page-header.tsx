import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { otherLocale } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { unsplash } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";
import { ImageReveal, Reveal, WordReveal } from "@/components/ui/motion";

/** Editorial header for inner pages: title on ivory, then a wide photograph. */
export async function PageHeader({
  eyebrow,
  title,
  titleAlt,
  highlight,
  description,
  image,
  crumbs,
}: {
  eyebrow: string;
  title: string;
  /** Optional title in the other language, shown small above the heading. */
  titleAlt?: string;
  highlight?: string;
  description?: string;
  image: string;
  crumbs: { label: string; href?: string }[];
}) {
  const { locale, dict } = await getI18n();

  return (
    <section className="pt-28 sm:pt-36">
      <div className="container-x">
        <Reveal>
          <nav aria-label={dict.common.breadcrumb}>
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-1.5">
                  {c.href ? (
                    <SmartLink href={c.href} className="link-underline transition-colors hover:text-ink">
                      {c.label}
                    </SmartLink>
                  ) : (
                    <span aria-current="page" className="text-ink">
                      {c.label}
                    </span>
                  )}
                  {i < crumbs.length - 1 && <ChevronRight className="size-3" aria-hidden />}
                </li>
              ))}
            </ol>
          </nav>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Reveal delay={0.05}>
              <p className="eyebrow">{eyebrow}</p>
            </Reveal>
            {titleAlt && (
              <Reveal delay={0.1}>
                <p lang={otherLocale(locale)} className="mt-6 font-display text-xl text-gold-deep italic ml:not-italic ml:text-lg">
                  {titleAlt}
                </p>
              </Reveal>
            )}
            <h1 className="t-h1 mt-5 text-balance text-ink">
              <WordReveal text={title} />
              {highlight && (
                <>
                  {" "}
                  <WordReveal text={highlight} delay={title.split(" ").length * 0.05} wordClassName="accent" />
                </>
              )}
            </h1>
          </div>
          {description && (
            <Reveal delay={0.2}>
              <p className="max-w-xl text-base leading-relaxed text-pretty text-muted sm:text-lg lg:pb-2 ml:leading-loose">
                {description}
              </p>
            </Reveal>
          )}
        </div>
      </div>

      <div className="container-x mt-12 sm:mt-16">
        <ImageReveal className="aspect-4/3 bg-cream sm:aspect-16/7">
          <Image src={unsplash(image, 2000)} alt="" fill preload sizes="(min-width: 1344px) 78rem, 100vw" className="object-cover" />
        </ImageReveal>
      </div>
    </section>
  );
}
