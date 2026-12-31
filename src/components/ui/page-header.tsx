import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { otherLocale } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { cn, isSample, photo } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";

/**
 * Header for inner pages: a full-width photograph with the title at its
 * foot, or a plain deep green band when there is no photo. It is always
 * dark at the top, because the navigation bar starts out transparent.
 */
export async function PageHeader({
  title,
  titleAlt,
  highlight,
  description,
  image,
  position = "center",
  crumbs,
}: {
  title: string;
  /** Optional title in the other language, shown small above the heading. */
  titleAlt?: string;
  highlight?: string;
  description?: string;
  image?: string;
  /** CSS object-position, to keep the decoration in view. */
  position?: string;
  crumbs: { label: string; href?: string }[];
}) {
  const { locale, dict } = await getI18n();

  return (
    <section
      className={cn(
        "relative isolate flex items-end overflow-hidden bg-band text-on-band [--focus:var(--band-accent)]",
        image ? "min-h-[72svh] lg:min-h-[min(44rem,78svh)]" : "",
      )}
    >
      {image ? (
        <>
          <Image
            src={photo(image, 2200)}
            alt=""
            fill
            preload
            sizes="100vw"
            className="hero-zoom -z-20 object-cover"
            style={{ objectPosition: position }}
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-[#0b1410]/92 via-[#0b1410]/50 to-[#0b1410]/45" />
        </>
      ) : (
        <div aria-hidden className="pookalam absolute -top-40 -right-40 -z-10 size-[38rem] text-band-accent opacity-15" />
      )}

      <div className="container-x pt-36 pb-12 lg:pt-44 lg:pb-16">
        <nav aria-label={dict.common.breadcrumb}>
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-on-band/85">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                {c.href ? (
                  <SmartLink href={c.href} className="link-underline transition-colors hover:text-on-band">
                    {c.label}
                  </SmartLink>
                ) : (
                  <span aria-current="page">{c.label}</span>
                )}
                {i < crumbs.length - 1 && <ChevronRight className="size-3.5" aria-hidden />}
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-6 grid grid-cols-1 gap-x-16 gap-y-5 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            {titleAlt && (
              <p lang={otherLocale(locale)} className="mb-2 text-band-accent">
                {titleAlt}
              </p>
            )}
            <h1 className="t-h1">
              {title}
              {highlight && ` ${highlight}`}
            </h1>
          </div>
          {description && <p className="max-w-xl text-[1.0625rem] text-pretty text-on-band/90 lg:pb-2 ml:text-base">{description}</p>}
        </div>
      </div>
    </section>
  );
}

/** Says when some or all of the photographs beside it are samples; nothing when they are all our own. */
export async function SamplePhotoNote({ images, className }: { images: string[]; className?: string }) {
  if (!images.some(isSample)) return null;
  const { dict } = await getI18n();
  return <p className={cn("text-sm text-fg-2", className)}>{images.every(isSample) ? dict.common.sampleNote : dict.common.someSampleNote}</p>;
}
