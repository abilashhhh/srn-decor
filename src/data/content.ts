import { siteConfig } from "@/config/site";
import type { Locale, Localized } from "@/i18n/config";

/**
 * Page content, written in English (`en`) and Malayalam (`ml`).
 * When you change one language, update the other one too.
 */

/**
 * TODO: real reviews from your customers, with their permission.
 * The reviews section stays hidden while this list is empty.
 *
 *   {
 *     quote: { en: "…", ml: "…" },
 *     name: { en: "…", ml: "…" },
 *     event: { en: "Wedding", ml: "വിവാഹം" },
 *     place: { en: "Ottapalam", ml: "ഒറ്റപ്പാലം" },
 *     photo: "/reviews/name.jpg", // optional
 *   },
 */
const testimonialData: { quote: Localized; name: Localized; event: Localized; place: Localized; photo?: string }[] = [];

/**
 * Towns we serve. The first one is our own place;
 * `km` is the distance by road from there, and the
 * matching road is drawn from data/map-geometry.json (routed on
 * OpenStreetMap data). `major` towns are labelled on the map at every size.
 */
export type Town = { id: string; name: Localized; at: [lng: number, lat: number]; km: number; major?: boolean };

export const towns: Town[] = [
  { id: "chittilamchery", name: { en: "Chittilamchery", ml: "ചിറ്റിലഞ്ചേരി" }, at: [siteConfig.geo.lng, siteConfig.geo.lat], km: 0, major: true },
  { id: "nemmara", name: { en: "Nemmara", ml: "നെന്മാറ" }, at: [76.6014, 10.5939], km: 6 },
  { id: "alathur", name: { en: "Alathur", ml: "ആലത്തൂർ" }, at: [76.5436, 10.6459], km: 8 },
  { id: "vadakkencherry", name: { en: "Vadakkencherry", ml: "വടക്കഞ്ചേരി" }, at: [76.48, 10.592], km: 10 },
  { id: "kollengode", name: { en: "Kollengode", ml: "കൊല്ലങ്കോട്" }, at: [76.6974, 10.6125], km: 18 },
  { id: "chittur", name: { en: "Chittur", ml: "ചിറ്റൂർ" }, at: [76.747, 10.699], km: 32, major: true },
  { id: "kalmandapam", name: { en: "Kalmandapam", ml: "കൽമണ്ഡപം" }, at: [76.668, 10.777], km: 33 },
  { id: "palakkad", name: { en: "Palakkad Town", ml: "പാലക്കാട് ടൗൺ" }, at: [76.6548, 10.7867], km: 34, major: true },
  { id: "olavakkode", name: { en: "Olavakkode", ml: "ഒലവക്കോട്" }, at: [76.639, 10.797], km: 35 },
  { id: "malampuzha", name: { en: "Malampuzha", ml: "മലമ്പുഴ" }, at: [76.684, 10.831], km: 40 },
  { id: "kanjikode", name: { en: "Kanjikode", ml: "കഞ്ചിക്കോട്" }, at: [76.7501, 10.7983], km: 42 },
  { id: "ottapalam", name: { en: "Ottapalam", ml: "ഒറ്റപ്പാലം" }, at: [76.3772, 10.7732], km: 42, major: true },
  { id: "thrissur", name: { en: "Thrissur", ml: "തൃശ്ശൂർ" }, at: [76.2144, 10.5276], km: 42, major: true },
  { id: "shoranur", name: { en: "Shoranur", ml: "ഷൊർണൂർ" }, at: [76.27, 10.762], km: 49 },
  { id: "cherpulassery", name: { en: "Cherpulassery", ml: "ചെർപ്പുളശ്ശേരി" }, at: [76.311, 10.877], km: 58 },
  { id: "pattambi", name: { en: "Pattambi", ml: "പട്ടാമ്പി" }, at: [76.195, 10.806], km: 61, major: true },
  { id: "mannarkkad", name: { en: "Mannarkkad", ml: "മണ്ണാർക്കാട്" }, at: [76.461, 10.992], km: 70, major: true },
  { id: "coimbatore", name: { en: "Coimbatore", ml: "കോയമ്പത്തൂർ" }, at: [76.9558, 11.0168], km: 84, major: true },
  { id: "malappuram", name: { en: "Malappuram", ml: "മലപ്പുറം" }, at: [76.074, 11.051], km: 96, major: true },
];

/** The promise block on the Services page. */
const promiseData: Localized[] = [
  { en: "A free first talk", ml: "ആദ്യം വെറുതെ സംസാരിക്കാം" },
  { en: "A written quote", ml: "കണക്ക് എഴുതിത്തരും" },
  { en: "Ready before your guests", ml: "അതിഥികൾ എത്തും മുമ്പേ റെഡി" },
  { en: "We clear up after", ml: "കഴിഞ്ഞാൽ ഞങ്ങൾ തന്നെ അഴിച്ചുമാറ്റും" },
];

/** "What matters to us" on the About page. */
const valueData: Localized[] = [
  { en: "Craft, not clutter", ml: "വാരിവലിച്ചല്ല, ഭംഗിയായി" },
  { en: "Tradition, respected", ml: "ആചാരങ്ങൾ അതുപോലെ തന്നെ" },
  { en: "Honest from the first call", ml: "ഉള്ളത് തുറന്നു പറയും" },
  { en: "Calm on the day", ml: "അന്ന് ടെൻഷൻ വേണ്ട" },
];

const aboutData: { title: Localized; highlight: Localized; lead: Localized } = {
  title: { en: "Rooted in Palakkad.", ml: "പാലക്കാടിന്റെ" },
  highlight: { en: "Crafted with heart.", ml: "സ്വന്തം അലങ്കാരക്കാർ." },
  lead: {
    en: "We plan, build and decorate, from the first sketch to the last lamp.",
    ml: "ആലോചന മുതൽ അവസാനത്തെ വിളക്ക് വരെ ഞങ്ങൾ കൂടെയുണ്ട്.",
  },
};

export function getTestimonials(locale: Locale) {
  return testimonialData.map((t) => ({
    quote: t.quote[locale],
    name: t.name[locale],
    event: t.event[locale],
    place: t.place[locale],
    photo: t.photo,
  }));
}

export type Testimonial = ReturnType<typeof getTestimonials>[number];

export function getServiceAreas(locale: Locale) {
  return towns.map((town) => town.name[locale]);
}

export function getAbout(locale: Locale) {
  return {
    title: aboutData.title[locale],
    highlight: aboutData.highlight[locale],
    lead: aboutData.lead[locale],
  };
}

export function getPromises(locale: Locale) {
  return promiseData.map((p) => p[locale]);
}

export function getValues(locale: Locale) {
  return valueData.map((v) => v[locale]);
}
