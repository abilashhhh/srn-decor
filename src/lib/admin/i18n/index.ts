import { ml } from "@/lib/admin/i18n/ml";

/*
 * The admin portal is written in English in the code; `t("Add item")` shows
 * that text, or its Malayalam from ml.ts. A phrase missing from ml.ts is a
 * type error, so nothing can be left untranslated by accident.
 */

export type Lang = "en" | "ml";
export type K = keyof typeof ml;
export type Vars = Record<string, string | number>;
export type T = (key: K, vars?: Vars) => string;

export const isLang = (v: unknown): v is Lang => v === "en" || v === "ml";

export function translate(lang: Lang, key: string, vars?: Vars) {
  const text = lang === "ml" ? ((ml as Record<string, string>)[key] ?? key) : key;
  return vars ? text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? "")) : text;
}

export const makeT = (lang: Lang): T => (key, vars) => translate(lang, key, vars);

/** A problem to show the person, in their language. Anything else thrown is a fault. */
export class Problem extends Error {
  constructor(
    readonly key: K,
    readonly vars?: Vars,
    /** The form field it belongs to. */
    readonly field?: string,
  ) {
    super(key);
  }
}
