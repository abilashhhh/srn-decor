"use client";

import type { MouseEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import {
  languageNames,
  localizePath,
  LOCALE_COOKIE,
  locales,
  otherLocale,
  stripLocale,
  type Locale,
} from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

function useSwitchTo() {
  const pathname = usePathname();
  const router = useRouter();
  const path = stripLocale(pathname);

  return (locale: Locale) => ({
    href: localizePath(locale, path),
    lang: locale,
    hrefLang: locale,
    onClick(e: MouseEvent<HTMLAnchorElement>) {
      // Remember the choice; the proxy uses it for plain English URLs.
      document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      router.push(`${localizePath(locale, path)}${window.location.search}`);
    },
  });
}

/**
 * Language switch. `compact` shows only the other language's name
 * (e.g. "മലയാളം" on English pages); `full` shows both as a toggle.
 */
export function LanguageSwitch({
  variant = "compact",
  tone = "dark",
  className,
}: {
  variant?: "compact" | "full";
  tone?: "dark" | "light";
  className?: string;
}) {
  const { locale, dict } = useI18n();
  const switchTo = useSwitchTo();

  if (variant === "compact") {
    const target = otherLocale(locale);
    return (
      <a
        {...switchTo(target)}
        aria-label={dict.common.switchLanguage}
        className={cn(
          "inline-flex h-11 items-center gap-2 px-1 text-base transition-colors",
          tone === "light" ? "text-on-band-2 hover:text-on-band" : "text-fg-2 hover:text-fg",
          className,
        )}
      >
        <Languages className="size-4 shrink-0" aria-hidden />
        <span className="link-underline whitespace-nowrap pb-0.5">{languageNames[target]}</span>
      </a>
    );
  }

  return (
    <div
      role="group"
      aria-label={dict.common.language}
      className={cn(
        "inline-flex rounded-full border p-1",
        tone === "light" ? "border-on-band-2/40" : "border-hair",
        className,
      )}
    >
      {locales.map((l) => {
        const active = l === locale;
        return active ? (
          <span
            key={l}
            lang={l}
            aria-current="true"
            className={cn(
              "flex h-11 items-center rounded-full px-5 text-base",
              tone === "light" ? "bg-on-band text-[#17392f]" : "bg-brand-soft text-fg",
            )}
          >
            {languageNames[l]}
          </span>
        ) : (
          <a
            key={l}
            {...switchTo(l)}
            className={cn(
              "flex h-11 items-center rounded-full px-5 text-base transition-colors",
              tone === "light" ? "text-on-band-2 hover:text-on-band" : "text-fg-2 hover:text-fg",
            )}
          >
            {languageNames[l]}
          </a>
        );
      })}
    </div>
  );
}
