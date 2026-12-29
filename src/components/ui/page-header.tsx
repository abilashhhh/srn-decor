import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { otherLocale } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { unsplash } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";

/** Header for inner pages: the title, then a wide photograph with a scalloped edge. */
export async function PageHeader({
  title,
  titleAlt,
  highlight,
  description,
  image,
  crumbs,
}: {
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
    <section className="pt-24 lg:pt-32">
      <div className="container-x">
        <nav aria-label={dict.common.breadcrumb}>
          <ol className="flex flex-wrap items-center gap-1.5 text-[0.9375rem] text-fg-2">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                {c.href ? (
                  <SmartLink href={c.href} className="link-underline transition-colors hover:text-fg">
                    {c.label}
                  </SmartLink>
                ) : (
                  <span aria-current="page" className="text-fg">
                    {c.label}
                  </span>
                )}
                {i < crumbs.length - 1 && <ChevronRight className="size-3.5" aria-hidden />}
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-10 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
          <div>
            {titleAlt && (
              <p lang={otherLocale(locale)} className="mb-3 text-lg text-brand">
                {titleAlt}
              </p>
            )}
            <h1 className="t-h1 text-fg">
              {title}
              {highlight && ` ${highlight}`}
            </h1>
          </div>
          {description && (
            <p className="max-w-xl text-lg text-pretty text-fg-2 lg:pb-2 ml:text-base">{description}</p>
          )}
        </div>
      </div>

      <div className="relative mt-10 aspect-4/3 scallop-b bg-tint sm:mt-12 sm:aspect-auto sm:h-[clamp(20rem,38vw,34rem)]">
        <Image src={unsplash(image, 2200)} alt="" fill preload sizes="100vw" className="object-cover" />
      </div>
    </section>
  );
}
