import { getHighlights } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";

/** What working with SRN is like, for the About page. */
export async function Highlights() {
  const { locale, dict } = await getI18n();
  const t = dict.whyUs;

  return (
    <section className="py-20 sm:py-28">
      <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <SectionHeading title={t.title} highlight={t.highlight} description={t.description} className="lg:sticky lg:top-32 lg:self-start" />
        <ul className="border-t border-hair">
          {getHighlights(locale).map((item) => (
            <li key={item.title} className="grid grid-cols-[2rem_1fr] gap-x-5 gap-y-1 border-b border-hair py-6 sm:grid-cols-[2rem_1fr_1.3fr] sm:items-baseline">
              <Icon name={item.icon} className="size-6 self-start text-gold-ink sm:mt-0.5" strokeWidth={1.4} />
              <h3 className="t-h3 text-fg">{item.title}</h3>
              <p className="col-start-2 text-fg-2 sm:col-start-3">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
