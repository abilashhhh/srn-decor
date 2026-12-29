import { getFilms } from "@/data/films";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { FilmCard } from "@/components/sections/film-card";

/** Short films of real setups. Hidden while data/films.ts is empty. */
export async function Films({ service }: { service?: string }) {
  const { locale, dict } = await getI18n();
  const films = getFilms(locale, service);
  if (films.length === 0) return null;
  const t = dict.films;

  return (
    <section className="py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading title={t.title} highlight={t.highlight} description={t.description} />
        <ul className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:px-0">
          {films.map((film) => (
            <li key={film.video} className="w-[70%] shrink-0 snap-start sm:w-[38%] lg:w-auto">
              <FilmCard film={film} kind={t.kinds[film.kind]} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
