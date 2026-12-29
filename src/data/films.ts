import type { Locale, Localized } from "@/i18n/config";

/**
 * Short films of your own work.
 *
 * TODO: add your videos, with the customers' permission. The films section
 * on the home and service pages stays hidden while this list is empty.
 * Nothing is downloaded from YouTube until a visitor presses play.
 *
 *   {
 *     video: "https://www.youtube.com/watch?v=…",  // YouTube link or Short, or "/films/setup.mp4"
 *     poster: "/films/setup.jpg",
 *     kind: "setup",                               // setup | stage | entry
 *     service: "wedding-decorations",              // optional: also shown on that service page
 *     title: { en: "…", ml: "…" },
 *   },
 */
export type FilmKind = "setup" | "stage" | "entry";

type FilmData = { video: string; poster: string; kind: FilmKind; service?: string; title: Localized };

export const films: FilmData[] = [];

export function getFilms(locale: Locale, service?: string) {
  return films.filter((f) => !service || f.service === service).map((f) => ({ ...f, title: f.title[locale] }));
}

export type Film = ReturnType<typeof getFilms>[number];
