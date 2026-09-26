import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { unsplash } from "@/lib/utils";
import { Eyebrow } from "@/components/ui/section-heading";
import { Reveal, WordReveal } from "@/components/ui/motion";
import { FairyLights } from "@/components/ui/fairy-lights";

export function PageHeader({
  eyebrow,
  title,
  titleMl,
  highlight,
  description,
  image,
  crumbs,
}: {
  eyebrow: string;
  title: string;
  /** Optional Malayalam name shown above the title. */
  titleMl?: string;
  highlight?: string;
  description?: string;
  image: string;
  crumbs: { label: string; href?: string }[];
}) {
  return (
    <section className="relative isolate flex min-h-[62vh] items-end overflow-hidden pt-36 pb-16 sm:pb-20">
      <Image
        src={unsplash(image, 2000)}
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-20 scale-105 object-cover opacity-45"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-ink/70 via-ink/60 to-ink" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgb(220_178_92/0.18),transparent_60%)]" />
      <FairyLights className="-z-10 opacity-70" density={0.5} />

      <div className="container-x">
        <Reveal>
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-stone">
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-1.5">
                  {c.href ? (
                    <Link href={c.href} className="transition-colors hover:text-gold-200">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-sand">
                      {c.label}
                    </span>
                  )}
                  {i < crumbs.length - 1 && <ChevronRight className="size-3" aria-hidden />}
                </li>
              ))}
            </ol>
          </nav>
        </Reveal>
        <Reveal delay={0.05}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>
        {titleMl && (
          <Reveal delay={0.1}>
            <p lang="ml" className="mt-5 font-malayalam text-lg text-gold-200/90">
              {titleMl}
            </p>
          </Reveal>
        )}
        <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.02] font-medium text-balance sm:text-6xl lg:text-7xl">
          <WordReveal text={title} />
          {highlight && (
            <>
              {" "}
              <WordReveal
                text={highlight}
                delay={title.split(" ").length * 0.06}
                wordClassName="italic text-gradient-gold"
              />
            </>
          )}
        </h1>
        {description && (
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-sand/85">{description}</p>
          </Reveal>
        )}
      </div>
      <div className="kasavu absolute inset-x-0 bottom-0 opacity-60" aria-hidden />
    </section>
  );
}
