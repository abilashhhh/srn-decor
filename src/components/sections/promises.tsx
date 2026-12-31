import { getPromises } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";

/** What every booking includes. */
export async function Promises() {
  const { locale, dict } = await getI18n();
  const t = dict.promises;

  return (
    <section className="py-14 sm:py-28">
      <div className="container-x grid grid-cols-1 gap-7 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <SectionHeading title={t.title} highlight={t.highlight} />
        <ul className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
          {getPromises(locale).map((p) => (
            <li key={p} className="border-t border-gold/60 pt-4 text-fg">
              {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
