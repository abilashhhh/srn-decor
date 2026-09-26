/**
 * Languages the site is published in.
 *
 * English is the default and lives at the plain URLs (/services);
 * Malayalam lives under /ml (/ml/services). See src/proxy.ts.
 */
export const locales = ["en", "ml"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** Remembers the language a visitor picked with the language switch. */
export const LOCALE_COOKIE = "srn-lang";

/** A value written once per language, e.g. `{ en: "Wedding", ml: "വിവാഹം" }`. */
export type Localized<T = string> = Record<Locale, T>;

export const htmlLang: Localized = { en: "en-IN", ml: "ml-IN" };
export const ogLocale: Localized = { en: "en_IN", ml: "ml_IN" };
export const languageNames: Localized = { en: "English", ml: "മലയാളം" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function otherLocale(locale: Locale): Locale {
  return locale === "en" ? "ml" : "en";
}

/**
 * The public URL of an internal path in a language.
 * localizePath("ml", "/services") → "/ml/services", localizePath("ml", "/#about") → "/ml#about"
 */
export function localizePath(locale: Locale, href: string) {
  if (locale === defaultLocale || !href.startsWith("/") || href.startsWith("//")) return href;
  if (href === "/" || href.startsWith("/#") || href.startsWith("/?")) return `/${locale}${href.slice(1)}`;
  return `/${locale}${href}`;
}

/** The path without its language prefix: "/ml/services" → "/services". */
export function stripLocale(pathname: string) {
  const [, first, ...rest] = pathname.split("/");
  if (!isLocale(first)) return pathname || "/";
  return `/${rest.join("/")}`;
}

/** Fills `{placeholders}` in a translated string. */
export function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
