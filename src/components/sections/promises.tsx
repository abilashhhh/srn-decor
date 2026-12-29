import { getPromises } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";

/** What every booking includes. */
export async function Promises() {
  const { locale, dict } = await getI18n();
  const t = dict.promises;

  return (
    <section className="bg-tint py-20 sm:py-24">
      <div className="container-x grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <SectionHeading title={t.title} highlight={t.highlight} />
        <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
          {getPromises(locale).map((p) => (
            <li key={p.title}>
              <h3 className="t-h3 text-fg">{p.title}</h3>
              <p className="mt-2 text-fg-2">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
