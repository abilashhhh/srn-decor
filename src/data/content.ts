import type { IconName } from "@/components/ui/icon";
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

const highlightData: { title: Localized; text: Localized; icon: IconName }[] = [
  {
    title: { en: "End-to-end management", ml: "തുടക്കം മുതൽ ഒടുക്കം വരെ" },
    text: {
      en: "Décor, stage, panthal and coordination under one roof — one call handles everything.",
      ml: "അലങ്കാരം, സ്റ്റേജ്, പന്തൽ, ഏകോപനം — എല്ലാം ഒരു കുടക്കീഴിൽ. ഒരൊറ്റ കോളിൽ എല്ലാം ശരിയാകും.",
    },
    icon: "layers",
  },
  {
    title: { en: "Fresh flowers, every time", ml: "എപ്പോഴും പുതുപ്പൂക്കൾ" },
    text: {
      en: "Jasmine, marigold and roses sourced fresh for each event.",
      ml: "ഓരോ ഇവന്റിനും മുല്ല, ജമന്തി, റോസ് എന്നിവ പുതുമയോടെ ശേഖരിക്കുന്നു.",
    },
    icon: "flower",
  },
  {
    title: { en: "Rooted in Kerala tradition", ml: "കേരള പാരമ്പര്യത്തിൽ വേരൂന്നി" },
    text: {
      en: "Nilavilakku, kasavu, kuruthola and pookalam — done with authenticity.",
      ml: "നിലവിളക്ക്, കസവ്, കുരുത്തോല, പൂക്കളം — തനിമ ചോരാതെ.",
    },
    icon: "lamp",
  },
  {
    title: { en: "Transparent pricing", ml: "സുതാര്യമായ നിരക്കുകൾ" },
    text: {
      en: "Itemised quotes with no surprises. Designs that respect your budget.",
      ml: "മറഞ്ഞിരിക്കുന്ന ചാർജുകളില്ലാത്ത വിശദമായ ക്വട്ടേഷൻ. നിങ്ങളുടെ ബജറ്റിനെ മാനിക്കുന്ന ഡിസൈനുകൾ.",
    },
    icon: "receipt",
  },
  {
    title: { en: "Always on time", ml: "എപ്പോഴും കൃത്യസമയത്ത്" },
    text: {
      en: "Setup completed well before the first guest walks in.",
      ml: "ആദ്യ അതിഥി എത്തുന്നതിന് ഏറെ മുമ്പേ എല്ലാം തയ്യാർ.",
    },
    icon: "clock",
  },
];

/** The promise block on the Services page. */
const promiseData: { title: Localized; text: Localized }[] = [
  {
    title: { en: "A free first consultation", ml: "സൗജന്യ ആദ്യ കൺസൾട്ടേഷൻ" },
    text: {
      en: "Ideas, a plan for your venue and honest advice — before you pay anything.",
      ml: "പണം നൽകുന്നതിന് മുമ്പേ ആശയങ്ങളും വേദിക്കായുള്ള ഒരു പ്ലാനും സത്യസന്ധമായ ഉപദേശവും.",
    },
  },
  {
    title: { en: "A written, itemised quote", ml: "രേഖാമൂലമുള്ള വിശദമായ ക്വട്ടേഷൻ" },
    text: {
      en: "Every line priced up front. No surprises on the day.",
      ml: "ഓരോ ഇനത്തിന്റെയും വില മുൻകൂട്ടി. അന്നേ ദിവസം അപ്രതീക്ഷിത ചാർജുകളില്ല.",
    },
  },
  {
    title: { en: "Ready before your guests", ml: "അതിഥികൾക്ക് മുമ്പേ തയ്യാർ" },
    text: {
      en: "Setup finishes well ahead of time, with a coordinator on site.",
      ml: "സമയത്തിന് ഏറെ മുമ്പേ സെറ്റപ്പ് പൂർത്തിയാകും; സ്ഥലത്ത് ഒരു കോർഡിനേറ്ററും ഉണ്ടാകും.",
    },
  },
  {
    title: { en: "We clear up after", ml: "ശേഷമുള്ള വൃത്തിയാക്കലും ഞങ്ങൾ" },
    text: {
      en: "Dismantling and clean-up are always included.",
      ml: "അഴിച്ചുമാറ്റലും വൃത്തിയാക്കലും എപ്പോഴും ഉൾപ്പെടുന്നു.",
    },
  },
];

/** "What we believe" on the About page. */
const valueData: { title: Localized; text: Localized }[] = [
  {
    title: { en: "Craft, not clutter", ml: "അലങ്കോലമല്ല, കരവിരുത്" },
    text: {
      en: "Fewer, better things, placed with intention. Every garland and every light has a reason to be there.",
      ml: "കുറച്ച്, എന്നാൽ മികച്ചവ — ലക്ഷ്യത്തോടെ ഒരുക്കിയവ. ഓരോ മാലയ്ക്കും ഓരോ വെളിച്ചത്തിനും അവിടെയുണ്ടാകാൻ ഒരു കാരണമുണ്ട്.",
    },
  },
  {
    title: { en: "Tradition, respected", ml: "പാരമ്പര്യത്തോട് ആദരവ്" },
    text: {
      en: "Rituals are never props. We learn each family's customs and honour them.",
      ml: "ആചാരങ്ങൾ ഒരിക്കലും വെറും അലങ്കാരമല്ല. ഓരോ കുടുംബത്തിന്റെയും ചിട്ടകൾ മനസ്സിലാക്കി ഞങ്ങൾ അവയെ മാനിക്കുന്നു.",
    },
  },
  {
    title: { en: "Honest from the first call", ml: "ആദ്യ കോൾ മുതൽ സത്യസന്ധത" },
    text: {
      en: "Clear quotes, realistic advice and no hidden extras — ever.",
      ml: "വ്യക്തമായ ക്വട്ടേഷൻ, പ്രായോഗികമായ ഉപദേശം, മറഞ്ഞിരിക്കുന്ന അധിക ചാർജുകൾ ഒരിക്കലുമില്ല.",
    },
  },
  {
    title: { en: "Calm on the day", ml: "അന്നേ ദിവസം ശാന്തത" },
    text: {
      en: "We arrive early, finish early and handle the surprises — so you don't have to.",
      ml: "നേരത്തെയെത്തി, നേരത്തെ പൂർത്തിയാക്കി, അപ്രതീക്ഷിതമായതെല്ലാം ഞങ്ങൾ കൈകാര്യം ചെയ്യും — നിങ്ങൾ വിഷമിക്കേണ്ടതില്ല.",
    },
  },
];

/** TODO: edit to tell the real SRN Decorations story. */
const aboutData: {
  title: Localized;
  highlight: Localized;
  lead: Localized;
  paragraphs: Localized<string[]>;
  /** An extra paragraph for the About page. */
  crew: Localized;
} = {
  lead: {
    en: "We believe the most beautiful celebrations feel effortless — to the family, and to every guest who walks in.",
    ml: "ഏറ്റവും മനോഹരമായ ആഘോഷങ്ങൾ അനായാസമായി തോന്നണം — കുടുംബത്തിനും, കടന്നുവരുന്ന ഓരോ അതിഥിക്കും. അതാണ് ഞങ്ങളുടെ വിശ്വാസം.",
  },
  crew: {
    en: "Behind every event is a small, dedicated crew — designers, florists and set builders — who plan carefully, arrive early and stay until the last lamp is packed away.",
    ml: "ഓരോ ഇവന്റിനും പിന്നിൽ ഡിസൈനർമാർ, ഫ്ലോറിസ്റ്റുകൾ, സെറ്റ് നിർമ്മാതാക്കൾ എന്നിവരടങ്ങുന്ന ചെറുതെങ്കിലും അർപ്പണബോധമുള്ള ഒരു ടീമുണ്ട് — ശ്രദ്ധയോടെ പ്ലാൻ ചെയ്ത്, നേരത്തെയെത്തി, അവസാന വിളക്കും പാക്ക് ചെയ്യുന്നത് വരെ അവർ കൂടെയുണ്ടാകും.",
  },
  title: { en: "Rooted in Palakkad.", ml: "പാലക്കാടിന്റെ മണ്ണിൽ വേരൂന്നി," },
  highlight: { en: "Crafted with heart.", ml: "ഹൃദയപൂർവം ഒരുക്കുന്നു." },
  paragraphs: {
    en: [
      "SRN Decorations works from a simple belief: every celebration, big or small, deserves to look and feel extraordinary. We plan, build and decorate the whole setting, from the first sketch to the last lamp.",
      "Our team brings Kerala traditions like nilavilakku, kasavu, jasmine and pookalam together with modern design and staging. A Noolukettu at home and a full wedding hall get the same care.",
    ],
    ml: [
      "ചെറുതായാലും വലുതായാലും, ഓരോ ആഘോഷവും മനോഹരമായിരിക്കണം എന്ന ലളിതമായ വിശ്വാസമാണ് SRN Decorations-ന്റെ അടിത്തറ. ആദ്യത്തെ രേഖാചിത്രം മുതൽ അവസാനത്തെ വിളക്ക് വരെ, മുഴുവൻ ഒരുക്കവും ഞങ്ങൾ പ്ലാൻ ചെയ്ത് നിർമ്മിച്ച് അലങ്കരിക്കുന്നു.",
      "നിലവിളക്ക്, കസവ്, മുല്ലപ്പൂ, പൂക്കളം തുടങ്ങിയ കേരളീയ പാരമ്പര്യങ്ങളെ ആധുനിക ഡിസൈനുമായി ഞങ്ങൾ ഇണക്കിച്ചേർക്കുന്നു. വീട്ടിലെ ഒരു നൂലുകെട്ടിനും വലിയൊരു വിവാഹ ഹാളിനും ഒരേ ശ്രദ്ധ.",
    ],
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

export function getHighlights(locale: Locale) {
  return highlightData.map((h) => ({ title: h.title[locale], text: h.text[locale], icon: h.icon }));
}

export function getAbout(locale: Locale) {
  return {
    title: aboutData.title[locale],
    highlight: aboutData.highlight[locale],
    lead: aboutData.lead[locale],
    paragraphs: aboutData.paragraphs[locale],
    crew: aboutData.crew[locale],
  };
}

export function getPromises(locale: Locale) {
  return promiseData.map((p) => ({ title: p.title[locale], text: p.text[locale] }));
}

export function getValues(locale: Locale) {
  return valueData.map((v) => ({ title: v.title[locale], text: v.text[locale] }));
}
