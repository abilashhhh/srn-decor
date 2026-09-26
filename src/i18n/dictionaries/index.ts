import type { Locale } from "@/i18n/config";
import { en, type Dictionary } from "./en";
import { ml } from "./ml";

export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { en, ml };

/** Server-side lookup. Client components read the dictionary through `useI18n()` instead. */
export function getDictionary(locale: Locale) {
  return dictionaries[locale];
}
