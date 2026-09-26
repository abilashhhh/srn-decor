import { getI18n } from "@/i18n/server";

/** A slow ribbon of the occasions we decorate. */
export async function Marquee() {
  const { dict } = await getI18n();
  const items = dict.marquee.items;
  const loop = [...items, ...items];

  return (
    <section aria-label={dict.marquee.label} className="mt-20 border-y border-line py-7 sm:mt-24 sm:py-9">
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div aria-hidden className="flex overflow-hidden mask-fade-x">
        <div className="flex shrink-0 animate-marquee items-center whitespace-nowrap">
          {[...loop, ...loop].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="flex items-center gap-10 pr-10 font-display text-3xl text-ink/80 italic sm:text-[2.6rem] ml:text-2xl ml:not-italic sm:ml:text-3xl"
            >
              {item}
              <span className="size-1.5 rotate-45 bg-gold" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
