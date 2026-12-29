import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { events, hasEvents } from "@/data/events";
import { serviceSlugs } from "@/data/services";
import { defaultLocale, htmlLang, localizePath, locales } from "@/i18n/config";
import { absoluteUrl } from "@/lib/utils";

const pages: { path: string; changeFrequency: "weekly" | "monthly" | "yearly"; priority: number }[] = [
  { path: "/", changeFrequency: "monthly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/services", changeFrequency: "monthly", priority: 0.9 },
  ...serviceSlugs.map((slug) => ({ path: `/services/${slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ...(siteConfig.show.packages || siteConfig.show.estimator ? [{ path: "/packages", changeFrequency: "monthly" as const, priority: 0.8 }] : []),
  { path: "/design-your-stage", changeFrequency: "monthly", priority: 0.7 },
  ...(hasEvents ? [{ path: "/events", changeFrequency: "weekly" as const, priority: 0.8 }] : []),
  ...events.map((e) => ({ path: `/events/${e.slug}`, changeFrequency: "yearly" as const, priority: 0.7 })),
  { path: "/gallery", changeFrequency: "weekly", priority: 0.8 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.7 },
];

/** Every page in English and Malayalam, each linked to its translation. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return pages.flatMap(({ path, changeFrequency, priority }) => {
    const languages = Object.fromEntries(locales.map((l) => [htmlLang[l], absoluteUrl(localizePath(l, path))]));
    return locales.map((locale) => ({
      url: absoluteUrl(localizePath(locale, path)),
      lastModified,
      changeFrequency,
      priority: locale === defaultLocale ? priority : priority - 0.1,
      alternates: { languages },
    }));
  });
}
