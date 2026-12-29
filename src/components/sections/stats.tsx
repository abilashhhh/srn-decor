import { siteConfig } from "@/config/site";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { Counter } from "@/components/ui/motion";

/** Headline numbers from config/site.ts. Hidden until real ones are filled in. */
export async function Stats({ className }: { className?: string }) {
  if (siteConfig.stats.length === 0) return null;
  const { locale } = await getI18n();
  return (
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-8 border-t border-hair pt-8 lg:grid-cols-4", className)}>
      {siteConfig.stats.map((stat) => (
        <div key={stat.label.en} className="flex flex-col">
          <dt className="order-2 mt-1 text-fg-2">{stat.label[locale]}</dt>
          <dd className="font-display text-4xl leading-tight text-fg sm:text-5xl">
            <Counter value={stat.value} suffix={stat.suffix} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
