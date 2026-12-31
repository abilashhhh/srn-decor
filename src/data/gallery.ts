import type { Locale, Localized } from "@/i18n/config";

/**
 * Gallery photos.
 *
 * TODO: these are free Unsplash stock photos used as samples, and the site
 * says so while `confirmed.photos` is false in src/config/site.ts.
 * Replace them with photos of SRN Decorations' own work: put the files in
 * /public/gallery and use e.g. id: "/gallery/wedding-01.jpg".
 *
 * Category names shown on the site live in the dictionaries
 * (src/i18n/dictionaries, under `gallery.categories`).
 */

export const galleryCategories = ["weddings", "receptions", "engagements", "birthdays", "corporate", "other"] as const;

export type GalleryCategory = (typeof galleryCategories)[number];

export type GalleryItem = {
  /** Unsplash id, or a path starting with "/" for local images. */
  id: string;
  alt: Localized;
  category: GalleryCategory;
  /** Width ÷ height of the photograph, so nothing is cropped or stretched. */
  ratio: number;
  /** Shown across the full width. Use for strong landscape photographs. */
  featured?: boolean;
};

/** A gallery item with its description in one language, ready for display. */
export type GalleryPhoto = Omit<GalleryItem, "alt"> & { alt: string };

export const gallery: GalleryItem[] = [
  { id: "1587271407850-8d438ca9fdf2", category: "weddings", ratio: 1.5, featured: true, alt: { en: "Grand wedding stage with floral canopy and chandeliers", ml: "പുഷ്പ മേലാപ്പും ഷാൻഡലിയറുകളുമുള്ള ഗംഭീര വിവാഹ വേദി" } },
  { id: "1744805624954-a6686543c3ff", category: "weddings", ratio: 0.67, alt: { en: "Garlands of light hanging from a tree above a wedding stage at dusk", ml: "സന്ധ്യയ്ക്ക് മരത്തിൽ നിന്ന് തൂങ്ങുന്ന പൂമാലകൾക്ക് താഴെ ഒരുക്കിയ വിവാഹ വേദി" } },
  { id: "1744891470493-44321ef136a2", category: "other", ratio: 1.5, alt: { en: "Outdoor Mehendi lounge with colourful canopies", ml: "വർണ്ണത്തുണികളാൽ ഒരുക്കിയ തുറന്ന മെഹന്ദി വേദി" } },
  { id: "1744804298431-57953e4eaba0", category: "receptions", ratio: 0.7, alt: { en: "Couple under a glowing floral ring at night", ml: "രാത്രിയിൽ പ്രകാശിക്കുന്ന പുഷ്പവലയത്തിന് താഴെ ദമ്പതികൾ" } },
  { id: "1741969494307-55394e3e4071", category: "birthdays", ratio: 1.5, alt: { en: "Pink balloon birthday décor with cake table", ml: "കേക്ക് മേശയോടെ പിങ്ക് ബലൂൺ ജന്മദിന അലങ്കാരം" } },
  { id: "1789971649652-ae5dfeeaa7b4", category: "other", ratio: 0.67, alt: { en: "Hanging marigold and jasmine garlands", ml: "തൂങ്ങിക്കിടക്കുന്ന ജമന്തി, മുല്ലപ്പൂ മാലകൾ" } },
  { id: "1727430256509-0f897d6f4765", category: "engagements", ratio: 0.67, alt: { en: "Couple exchanging rings under falling petals", ml: "പൂവിതളുകൾ പൊഴിയുമ്പോൾ മോതിരം കൈമാറുന്ന ദമ്പതികൾ" } },
  { id: "1587271636175-90d58cdad458", category: "weddings", ratio: 1.5, alt: { en: "Round floral mandapam canopy for a wedding", ml: "വിവാഹത്തിനായുള്ള പുഷ്പ മണ്ഡപം" } },
  { id: "1772127822525-7eda37383b9f", category: "receptions", ratio: 1.5, featured: true, alt: { en: "Garden reception under white draped canopies", ml: "വെള്ളത്തുണി മേലാപ്പിന് കീഴിൽ ഉദ്യാന റിസപ്ഷൻ" } },
  { id: "1761472606347-bfebc5a3e546", category: "weddings", ratio: 0.67, alt: { en: "Ornate arched stage with chandeliers", ml: "ഷാൻഡലിയറുകളോടു കൂടിയ കമാന വേദി" } },
  { id: "1577083753695-e010191bacb5", category: "other", ratio: 1.5, alt: { en: "Lit clay lamps surrounded by petals", ml: "പൂവിതളുകൾക്കിടയിൽ കത്തിച്ച മൺചിരാതുകൾ" } },
  { id: "1744804298565-a25360f791ec", category: "engagements", ratio: 0.67, alt: { en: "Couple among hanging jasmine strings", ml: "മുല്ലമാലകൾക്കിടയിൽ ദമ്പതികൾ" } },
  { id: "1758870041148-31d28fdf34d9", category: "birthdays", ratio: 1.5, alt: { en: "Gold and white balloon arch with a lit number 18", ml: "പ്രകാശിക്കുന്ന 18 എന്ന അക്കവും സ്വർണ്ണ, വെള്ള ബലൂൺ കമാനവും" } },
  { id: "1772127822514-682aeffcc0d3", category: "receptions", ratio: 0.7, alt: { en: "Outdoor table with red roses under white drapes", ml: "വെള്ളത്തുണികൾക്ക് താഴെ ചുവന്ന റോസാപ്പൂക്കളോടെ മേശ" } },
  { id: "1519167758481-83f550bb49b3", category: "corporate", ratio: 1.55, alt: { en: "Ballroom set with round tables and gold chairs", ml: "വട്ടമേശകളും സ്വർണ്ണ കസേരകളും നിരത്തിയ ഹാൾ" } },
  { id: "1744891471118-f74c0453cd21", category: "other", ratio: 1.5, alt: { en: "Draped entrance for a Haldi ceremony", ml: "ഹൽദി ചടങ്ങിനായി തുണികളാൽ ഒരുക്കിയ കവാടം" } },
  { id: "1772127822562-a898d9f5733c", category: "weddings", ratio: 0.72, alt: { en: "Outdoor mandapam with clear chairs and mountain views", ml: "മലനിരകൾക്ക് മുന്നിൽ തുറന്ന വിവാഹ മണ്ഡപം" } },
  { id: "1756190564669-215843660e93", category: "weddings", ratio: 1.29, featured: true, alt: { en: "Bride and groom before a palace arch lined with flowers", ml: "പൂക്കളാൽ അലങ്കരിച്ച കൊട്ടാര കമാനത്തിന് മുന്നിൽ വധൂവരന്മാർ" } },
  { id: "1780586382191-bef9c740798e", category: "birthdays", ratio: 1.5, alt: { en: "White and clear balloons around a cake table", ml: "കേക്ക് മേശയ്ക്ക് ചുറ്റും വെള്ള ബലൂണുകൾ" } },
  { id: "1787295779632-0d3689d03b0a", category: "other", ratio: 0.75, alt: { en: "Women in kasavu sarees arranging an Onam pookalam", ml: "കസവ് സാരിയുടുത്ത സ്ത്രീകൾ ഓണപ്പൂക്കളം ഒരുക്കുന്നു" } },
  { id: "1760080839536-1936f4ec2c23", category: "receptions", ratio: 1.5, alt: { en: "Couple on a decorated stage with sparklers", ml: "അലങ്കരിച്ച വേദിയിൽ പൂത്തിരികൾക്കിടയിൽ ദമ്പതികൾ" } },
  { id: "1771992228898-79342c9c1c39", category: "other", ratio: 1.5, alt: { en: "Hennaed hands holding marigold garlands", ml: "ജമന്തിമാല പിടിച്ച മൈലാഞ്ചിക്കൈകൾ" } },
  { id: "1768776183122-95c7d3adbf3e", category: "other", ratio: 1.5, alt: { en: "Lit BABY letters with pastel balloons", ml: "പാസ്റ്റൽ ബലൂണുകൾക്കിടയിൽ പ്രകാശിക്കുന്ന BABY അക്ഷരങ്ങൾ" } },
  { id: "1511578314322-379afb476865", category: "corporate", ratio: 1.5, alt: { en: "Conference hall set for a corporate event", ml: "കോർപ്പറേറ്റ് പരിപാടിക്കായി ഒരുക്കിയ ഹാൾ" } },
  { id: "1635192592106-77a5aacbe1a3", category: "other", ratio: 1.32, alt: { en: "Ring of lamps on a flower pookalam", ml: "പൂക്കളത്തിന് ചുറ്റും ദീപവലയം" } },
  { id: "1643175816971-a463dee6ae61", category: "birthdays", ratio: 1.5, alt: { en: "Gold birthday banner with balloons and streamers", ml: "സ്വർണ്ണ ബലൂണുകളും തോരണങ്ങളുമുള്ള ജന്മദിന ബാനർ" } },
  { id: "1540575467063-178a50c2df87", category: "corporate", ratio: 1.5, alt: { en: "Audience at a staged conference", ml: "കോൺഫറൻസിലെ സദസ്സ്" } },
];

export function galleryPhotos(locale: Locale, items: GalleryItem[] = gallery): GalleryPhoto[] {
  return items.map((item) => ({ ...item, alt: item.alt[locale] }));
}

/** Photos on the home page: none of them appears elsewhere on it. */
const homeIds = [
  "1744891470493-44321ef136a2",
  "1744804298431-57953e4eaba0",
  "1744804298565-a25360f791ec",
  "1758870041148-31d28fdf34d9",
  "1789971649652-ae5dfeeaa7b4",
  "1780586382191-bef9c740798e",
  "1771992228898-79342c9c1c39",
  "1727430256509-0f897d6f4765",
  "1643175816971-a463dee6ae61",
];

export function homeGallery(locale: Locale) {
  return galleryPhotos(
    locale,
    homeIds.map((id) => gallery.find((g) => g.id === id)!),
  );
}
