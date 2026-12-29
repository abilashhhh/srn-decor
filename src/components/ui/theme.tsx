"use client";

import { useLayoutEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "srn-theme";

/*
 * Runs before the first paint so the page never flashes the wrong theme:
 * the visitor's saved choice wins, otherwise the device setting is followed.
 */
const script = `(function(){var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)");function s(){d=document.documentElement;var t=null;try{t=localStorage.getItem("${STORAGE_KEY}")}catch(e){}d.dataset.theme=t==="dark"||t==="light"?t:m.matches?"dark":"light"}s();m.addEventListener("change",s)})()`;

function applyTheme() {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {}
  const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = saved === "dark" || saved === "light" ? saved : system;
}

/** Place first inside <body>. <html> needs `suppressHydrationWarning`. */
export function ThemeScript() {
  // Switching language replaces <html>, which drops the attribute; put it back before paint.
  useLayoutEffect(applyTheme, []);

  return (
    <script
      // Browsers only run this from the server's HTML; see the Next.js "preventing flash" guide.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Private browsing: the choice lasts until the page is closed.
  }
}

/** Sun / moon button. The icon follows data-theme in CSS, so it is right from the first paint. */
export function ThemeToggle({ className }: { className?: string }) {
  const { dict } = useI18n();
  return <ThemeButton label={dict.common.switchTheme} className={className} />;
}

/** The same button without the website's dictionary, for the admin portal. */
export function ThemeButton({ label, className }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-current/10",
        className,
      )}
    >
      <Moon className="size-5 dark:hidden" strokeWidth={1.75} aria-hidden />
      <Sun className="hidden size-5 dark:block" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
