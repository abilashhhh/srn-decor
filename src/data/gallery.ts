import type { Locale, Localized } from "@/i18n/config";

/**
 * Gallery photos.
 *
 * TODO: these are free Unsplash stock photos used as placeholders.
 * Replace them with photos of SRN Decorations' own work before launch —
 * put the files in /public/gallery and use e.g. id: "/gallery/wedding-01.jpg".
 *
 * Category names shown on the site live in the dictionaries
 * (src/i18n/dictionaries, under `gallery.categories`).
 */

export const galleryCategories = [
  "weddings",
  "receptions",
  "haldi",
  "birthdays",
  "babyShowers",
  "corporate",
  "stage",
  "traditional",
] as const;

export type GalleryCategory = (typeof galleryCategories)[number];

export type GalleryItem = {
  /** Unsplash id, or a path starting with "/" for local images. */
  id: string;
  alt: Localized;
  category: GalleryCategory;
  shape: "tall" | "wide" | "square";
};

/** A gallery item with its description in one language, ready for display. */
export type GalleryPhoto = Omit<GalleryItem, "alt"> & { alt: string };

export const gallery: GalleryItem[] = [
  { id: "1587271407850-8d438ca9fdf2", category: "weddings", shape: "wide", alt: { en: "Grand wedding stage with floral canopy and chandeliers", ml: "പുഷ്പ മേലാപ്പും ഷാൻഡലിയറുകളുമുള്ള ഗംഭീര വിവാഹ വേദി" } },
  { id: "1587271636175-90d58cdad458", category: "weddings", shape: "tall", alt: { en: "Floral mandapam canopy for a traditional wedding", ml: "പരമ്പരാഗത വിവാഹത്തിനായുള്ള പുഷ്പ മണ്ഡപം" } },
  { id: "1789971649652-ae5dfeeaa7b4", category: "traditional", shape: "tall", alt: { en: "Hanging marigold and jasmine garlands", ml: "തൂങ്ങിക്കിടക്കുന്ന ജമന്തി-മുല്ലപ്പൂ മാലകൾ" } },
  { id: "1741969494307-55394e3e4071", category: "birthdays", shape: "square", alt: { en: "Pink balloon birthday décor with cake table", ml: "കേക്ക് ടേബിളോടു കൂടിയ പിങ്ക് ബലൂൺ ജന്മദിന അലങ്കാരം" } },
  { id: "1744805624954-a6686543c3ff", category: "weddings", shape: "tall", alt: { en: "Stage decorated with golden hanging installations at dusk", ml: "സന്ധ്യാവെളിച്ചത്തിൽ സ്വർണ്ണ നിറമുള്ള തൂക്കുഅലങ്കാരങ്ങളോടെ ഒരുക്കിയ വേദി" } },
  { id: "1727430256509-0f897d6f4765", category: "receptions", shape: "wide", alt: { en: "Couple exchanging rings under falling petals", ml: "പൂവിതളുകൾ പൊഴിയുന്നതിനിടെ മോതിരം കൈമാറുന്ന ദമ്പതികൾ" } },
  { id: "1744891471118-f74c0453cd21", category: "haldi", shape: "square", alt: { en: "Colourful drape entrance for a Haldi ceremony", ml: "ഹൽദി ചടങ്ങിനായി വർണ്ണത്തുണികളാൽ ഒരുക്കിയ പ്രവേശന കവാടം" } },
  { id: "1470229722913-7c0e2dbbafd3", category: "stage", shape: "wide", alt: { en: "Concert stage lighting over a crowd", ml: "സദസ്സിന് മുകളിൽ കൺസേർട്ട് സ്റ്റേജ് ലൈറ്റിംഗ്" } },
  { id: "1577083753695-e010191bacb5", category: "traditional", shape: "square", alt: { en: "Lit clay oil lamps surrounded by flower petals", ml: "പൂവിതളുകൾക്കിടയിൽ കത്തിച്ച മൺചിരാതുകൾ" } },
  { id: "1768776183122-95c7d3adbf3e", category: "babyShowers", shape: "wide", alt: { en: "Illuminated BABY letters with pastel balloons", ml: "പാസ്റ്റൽ ബലൂണുകളോടൊപ്പം പ്രകാശിക്കുന്ന BABY അക്ഷരങ്ങൾ" } },
  { id: "1756190564669-215843660e93", category: "weddings", shape: "tall", alt: { en: "Bride and groom walking under a floral palace arch", ml: "പുഷ്പ കമാനത്തിനടിയിലൂടെ നടക്കുന്ന വധൂവരന്മാർ" } },
  { id: "1772127822525-7eda37383b9f", category: "receptions", shape: "wide", alt: { en: "Outdoor reception with draped white canopy", ml: "വെള്ള മേലാപ്പുള്ള ഔട്ട്ഡോർ റിസപ്ഷൻ" } },
  { id: "1771992228898-79342c9c1c39", category: "haldi", shape: "tall", alt: { en: "Henna hands holding marigold garlands", ml: "ജമന്തി മാലകൾ പിടിച്ച മൈലാഞ്ചിയണിഞ്ഞ കൈകൾ" } },
  { id: "1758870041148-31d28fdf34d9", category: "birthdays", shape: "square", alt: { en: "Gold and white balloon setup with LED number 18", ml: "LED '18' അക്കത്തോടെ സ്വർണ്ണ-വെള്ള ബലൂൺ ഒരുക്കം" } },
  { id: "1511578314322-379afb476865", category: "corporate", shape: "wide", alt: { en: "Conference hall set up for a corporate event", ml: "കോർപ്പറേറ്റ് ഇവന്റിനായി ഒരുക്കിയ കോൺഫറൻസ് ഹാൾ" } },
  { id: "1787295779632-0d3689d03b0a", category: "traditional", shape: "square", alt: { en: "Women in Kerala kasavu sarees arranging an Onam pookalam", ml: "കസവ് സാരിയുടുത്ത സ്ത്രീകൾ ഓണപ്പൂക്കളം ഒരുക്കുന്നു" } },
  { id: "1761472606347-bfebc5a3e546", category: "weddings", shape: "square", alt: { en: "Ornate arched stage with chandeliers", ml: "ഷാൻഡലിയറുകളോടു കൂടിയ അലംകൃത കമാന വേദി" } },
  { id: "1744804298431-57953e4eaba0", category: "receptions", shape: "tall", alt: { en: "Couple celebrating under a glowing floral ring with confetti", ml: "പ്രകാശിക്കുന്ന പുഷ്പ വലയത്തിനു കീഴിൽ ആഘോഷിക്കുന്ന ദമ്പതികൾ" } },
  { id: "1514525253161-7a46d19cd819", category: "stage", shape: "square", alt: { en: "Colourful stage lights and confetti", ml: "വർണ്ണാഭമായ സ്റ്റേജ് ലൈറ്റുകളും കോൺഫെറ്റിയും" } },
  { id: "1644785421448-e1b038f2381e", category: "babyShowers", shape: "square", alt: { en: "Baby boy themed balloon décor", ml: "ആൺകുഞ്ഞിനായുള്ള തീം ബലൂൺ അലങ്കാരം" } },
  { id: "1744891470493-44321ef136a2", category: "haldi", shape: "wide", alt: { en: "Vibrant outdoor Mehendi setup with colourful canopies", ml: "വർണ്ണക്കുടകളോടെ ഒരുക്കിയ ഔട്ട്ഡോർ മെഹന്ദി വേദി" } },
  { id: "1643175816971-a463dee6ae61", category: "birthdays", shape: "wide", alt: { en: "Happy birthday banner with gold balloons and streamers", ml: "സ്വർണ്ണ ബലൂണുകളും സ്ട്രീമറുകളുമുള്ള ഹാപ്പി ബർത്ത്ഡേ ബാനർ" } },
  { id: "1635192592106-77a5aacbe1a3", category: "traditional", shape: "square", alt: { en: "Circle of diyas on a flower rangoli", ml: "പൂക്കളത്തിന് ചുറ്റും ദീപങ്ങളുടെ വലയം" } },
  { id: "1540575467063-178a50c2df87", category: "corporate", shape: "square", alt: { en: "Audience at a professionally staged conference", ml: "പ്രൊഫഷണലായി ഒരുക്കിയ കോൺഫറൻസിലെ സദസ്സ്" } },
  { id: "1760080839536-1936f4ec2c23", category: "weddings", shape: "wide", alt: { en: "Bride and groom with sparklers on a decorated stage", ml: "അലങ്കരിച്ച വേദിയിൽ സ്പാർക്ക്ലറുകളോടൊപ്പം വധൂവരന്മാർ" } },
  { id: "1780586382191-bef9c740798e", category: "babyShowers", shape: "tall", alt: { en: "Elegant white and clear balloon display", ml: "വെള്ളയും സുതാര്യവുമായ ബലൂണുകളുടെ മനോഹര ഒരുക്കം" } },
  { id: "1772127822514-682aeffcc0d3", category: "receptions", shape: "square", alt: { en: "Outdoor reception table décor with red roses", ml: "ചുവന്ന റോസാപ്പൂക്കളോടെ ഔട്ട്ഡോർ റിസപ്ഷൻ ടേബിൾ അലങ്കാരം" } },
  { id: "1459749411175-04bf5292ceea", category: "stage", shape: "tall", alt: { en: "Stage lit in warm gold with crowd", ml: "ഇളം സ്വർണ്ണ വെളിച്ചത്തിൽ വേദിയും സദസ്സും" } },
];

export function galleryPhotos(locale: Locale, items: GalleryItem[] = gallery): GalleryPhoto[] {
  return items.map((item) => ({ ...item, alt: item.alt[locale] }));
}
