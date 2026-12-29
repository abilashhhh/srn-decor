import { getProcessSteps } from "@/data/content";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";

/** Five steps joined by a thread: down the side on phones, across the top on desktop. */
export async function Process() {
  const { locale, dict } = await getI18n();
  const t = dict.process;

  return (
    <section className="py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading title={t.title} highlight={t.highlight} description={t.description} />
        <ol className="mt-12 grid lg:grid-cols-5 lg:gap-8">
          {getProcessSteps(locale).map((step, i, all) => (
            <li key={step.title} className="relative grid grid-cols-[2.75rem_1fr] gap-x-5 pb-9 last:pb-0 lg:block lg:pb-0">
              {i < all.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-11 bottom-0 left-[1.375rem] w-px bg-hair lg:top-[1.375rem] lg:right-[-2rem] lg:bottom-auto lg:left-11 lg:h-px lg:w-auto"
                />
              )}
              <span
                aria-hidden
                className="flex size-11 items-center justify-center rounded-full bg-brand-soft font-medium text-fg tabular-nums"
              >
                {i + 1}
              </span>
              <div className="pt-1.5 lg:pt-6">
                <h3 className="t-h3 text-fg">{step.title}</h3>
                <p className="mt-2 text-fg-2">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
