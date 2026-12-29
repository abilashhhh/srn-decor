import type { Locale, Localized } from "@/i18n/config";
import type { DecorStyleId } from "@/data/styles";

/**
 * Real events decorated by SRN Decorations.
 *
 * TODO: add an entry for each event you may show, with the family's
 * permission. As soon as there is one, the site gains an Events page, a page
 * per event, and links from the gallery, the matching service and the home
 * page. While the list is empty, none of that is shown.
 *
 *   {
 *     slug: "anjali-vishnu-ottapalam",      // the page address: /events/…
 *     name: { en: "…", ml: "…" },           // couple or event name
 *     place: { en: "Ottapalam", ml: "ഒറ്റപ്പാലം" },
 *     date: "2026-11-14",
 *     guests: 600,
 *     style: "kerala",                      // kerala | royal | garden | minimal
 *     service: "wedding-decorations",       // slug from data/services.ts
 *     summary: { en: "…", ml: "…" },
 *     work: { en: ["…"], ml: ["…"] },       // what we did
 *     cover: "/events/anjali-vishnu/01.jpg",
 *     photos: [{ src: "/events/anjali-vishnu/02.jpg", ratio: 1.5, alt: { en: "…", ml: "…" } }], // 8 to 15
 *   },
 */
export type EventStory = {
  slug: string;
  name: Localized;
  place: Localized;
  date: string;
  guests: number;
  style: DecorStyleId;
  service: string;
  summary: Localized;
  work: Localized<string[]>;
  cover: string;
  photos: { src: string; ratio: number; alt: Localized }[];
};

export const events: EventStory[] = [];

export const hasEvents = events.length > 0;

/** Newest first; optionally only those of one service. */
export function getEvents(locale: Locale, service?: string) {
  return events
    .filter((e) => !service || e.service === service)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((e) => ({
      ...e,
      name: e.name[locale],
      place: e.place[locale],
      summary: e.summary[locale],
      work: e.work[locale],
      photos: e.photos.map((p) => ({ ...p, alt: p.alt[locale] })),
    }));
}

export type LocalizedEvent = ReturnType<typeof getEvents>[number];
