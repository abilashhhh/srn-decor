import { lang } from "next/root-params";
import { defaultLocale, isLocale, localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

/** The current page's language and text, for Server Components. */
export async function getI18n() {
  const value = await lang();
  const locale: Locale = isLocale(value) ? value : defaultLocale;
  return {
    locale,
    dict: getDictionary(locale),
    href: (path: string) => localizePath(locale, path),
  };
}
