import { getPromises } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";

/** Four promises on a dark band. */
export async function Promises() {
  const { locale, dict } = await getI18n();
  const t = dict.promises;

  return (
    <section className="bg-ink py-24 text-ivory sm:py-28">
      <div className="container-x">
        <SectionHeading tone="dark" align="left" eyebrow={t.eyebrow} title={t.title} highlight={t.highlight} />
        <ul className="mt-14 grid gap-px bg-ivory/10 sm:grid-cols-2 lg:grid-cols-4">
          {getPromises(locale).map((p, i) => (
            <li key={p.title} className="bg-ink py-8 sm:px-8 sm:py-10 lg:first:pl-0">
              <Reveal delay={i * 0.08} className="h-full">
                <span className="font-display text-lg text-gold-soft tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="t-h3 mt-4 text-ivory">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-sand ml:leading-loose">{p.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
