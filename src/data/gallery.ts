import type { Locale, Localized } from "@/i18n/config";

/**
 * Gallery photos.
 *
 * Files in /public/gallery are our own work. Anything with an Unsplash id is a
 * sample, and the site says so wherever one is shown (`isSample` in lib/utils).
 * To add a photo, put the file in /public/gallery and use its path as the id.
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
  // Our own work
  { id: "/gallery/marble-gold.jpg", category: "receptions", ratio: 2, featured: true, alt: { en: "Marble-look panels framed in gold, white flowers and pampas on a reception stage", ml: "സ്വർണ്ണ ഫ്രെയിമുള്ള മാർബിൾ പാനലുകളും വെള്ളപ്പൂക്കളുമുള്ള റിസപ്ഷൻ വേദി" } },
  { id: "/gallery/couple-walk.jpg", category: "receptions", ratio: 0.81, alt: { en: "Couple walking the red carpet at a garden wedding reception", ml: "ഉദ്യാന റിസപ്ഷനിൽ ചുവന്ന പരവതാനിയിലൂടെ നടന്നുവരുന്ന ദമ്പതികൾ" } },
  { id: "/gallery/light-tunnel.jpg", category: "receptions", ratio: 1.14, alt: { en: "Red carpet walkway through a tunnel of fairy lights", ml: "ഫെയറി ലൈറ്റുകൾ കൊണ്ടുള്ള തുരങ്കത്തിലൂടെ ചുവന്ന പരവതാനി" } },
  { id: "/gallery/gold-mandapam.jpg", category: "weddings", ratio: 1.41, alt: { en: "Gold carved wedding stage with Radha Krishna on a wall of red roses", ml: "ചുവന്ന റോസാപ്പൂക്കൾക്ക് മുന്നിൽ രാധാകൃഷ്ണ ശിൽപമുള്ള സ്വർണ്ണ വിവാഹ വേദി" } },
  { id: "/gallery/garden-stage.jpg", category: "receptions", ratio: 1.36, alt: { en: "Outdoor reception stage with a flower ring among palm trees", ml: "പനകൾക്കിടയിൽ പൂവലയമുള്ള തുറന്ന റിസപ്ഷൻ വേദി" } },
  { id: "/gallery/panthal-aisle.jpg", category: "other", ratio: 0.75, alt: { en: "Panthal with a frilled maroon and white ceiling over rows of covered chairs", ml: "മെറൂണും വെള്ളയും ഞൊറിഞ്ഞ മേൽത്തട്ടുള്ള പന്തലും നിരത്തിയ കസേരകളും" } },
  { id: "/gallery/green-arches.jpg", category: "receptions", ratio: 1.46, alt: { en: "Gold arches, chandeliers and fresh greenery behind a cream sofa", ml: "സ്വർണ്ണ കമാനങ്ങളും ഷാൻഡലിയറുകളും പച്ചിലകളുമുള്ള വേദി" } },
  { id: "/gallery/ganesha-roses.jpg", category: "weddings", ratio: 1.34, alt: { en: "Ganesha framed by carved pillars and a canopy of red roses", ml: "കൊത്തുപണിയുള്ള തൂണുകൾക്കും ചുവന്ന റോസാപ്പൂക്കൾക്കും നടുവിൽ ഗണപതി" } },
  { id: "/gallery/valakappu.jpg", category: "other", ratio: 1.2, alt: { en: "Valakappu stage with a banana leaf backdrop and hanging flower strings", ml: "വാഴയില പശ്ചാത്തലവും പൂമാലകളുമുള്ള വളകാപ്പ് വേദി" } },
  { id: "/gallery/bronze-pillars.jpg", category: "weddings", ratio: 1.6, alt: { en: "Bronze pillars, hanging white flowers and gold panels on a wedding stage", ml: "വെങ്കല നിറമുള്ള തൂണുകളും തൂങ്ങുന്ന വെള്ളപ്പൂക്കളുമുള്ള വിവാഹ വേദി" } },
  { id: "/gallery/white-ring.jpg", category: "engagements", ratio: 2.38, featured: true, alt: { en: "White flower ring and slatted panels under a curtain of fairy lights", ml: "ഫെയറി ലൈറ്റുകൾക്ക് താഴെ വെള്ളപ്പൂക്കളുടെ വലയം" } },
  { id: "/gallery/temple-entrance.jpg", category: "weddings", ratio: 1.53, alt: { en: "Carved entrance with red roses and a Ganesha statue", ml: "ചുവന്ന റോസാപ്പൂക്കളും ഗണപതി ശിൽപവുമുള്ള കൊത്തുപണി കവാടം" } },
  { id: "/gallery/rose-side.jpg", category: "receptions", ratio: 1.26, alt: { en: "Red rose canopy, gold sofa and tall candles beneath yellow drapes", ml: "മഞ്ഞത്തുണികൾക്ക് താഴെ ചുവന്ന റോസാപ്പൂക്കളും സ്വർണ്ണ സോഫയും" } },
  { id: "/gallery/peacock.jpg", category: "weddings", ratio: 1.66, alt: { en: "Peacock feather backdrop between gold carved panels", ml: "സ്വർണ്ണ പാനലുകൾക്കിടയിൽ മയിൽപ്പീലി പശ്ചാത്തലം" } },
  { id: "/gallery/panthal-stage.jpg", category: "engagements", ratio: 0.745, alt: { en: "Outdoor engagement stage under a maroon and white panthal", ml: "മെറൂൺ, വെള്ള പന്തലിന് താഴെ തുറന്ന സ്ഥലത്തെ വിവാഹനിശ്ചയ വേദി" } },
  { id: "/gallery/pink-frame.jpg", category: "birthdays", ratio: 0.98, alt: { en: "Birthday stage with pink flowers, gold drapes and a chandelier", ml: "പിങ്ക് പൂക്കളും സ്വർണ്ണ തുണികളും ഷാൻഡലിയറുമുള്ള ജന്മദിന വേദി" } },
  { id: "/gallery/kasavu-fan.jpg", category: "weddings", ratio: 1.27, alt: { en: "Kasavu fan backdrop edged with flowers, with nettipattam on both sides", ml: "പൂക്കൾ കൊണ്ട് അരികിട്ട കസവ് വിശറിയും ഇരുവശത്തും നെറ്റിപ്പട്ടവും" } },
  { id: "/gallery/angel-wings.jpg", category: "other", ratio: 1.57, alt: { en: "White angel wings and pastel flowers for a baptism", ml: "മാമോദീസയ്ക്കായി വെള്ള മാലാഖച്ചിറകുകളും ഇളം നിറമുള്ള പൂക്കളും" } },
  { id: "/gallery/fairy-ring.jpg", category: "receptions", ratio: 1.38, alt: { en: "Red and white flower ring against a curtain of small lights", ml: "ചെറുവിളക്കുകളുടെ തിരശ്ശീലയ്ക്ക് മുന്നിൽ ചുവപ്പും വെള്ളയും പൂവലയം" } },
  { id: "/gallery/floral-arch.jpg", category: "receptions", ratio: 2.25, featured: true, alt: { en: "Reception stage under arches of white and yellow flowers", ml: "വെള്ളയും മഞ്ഞയും പൂക്കമാനങ്ങൾക്ക് താഴെ റിസപ്ഷൻ വേദി" } },
  { id: "/gallery/lantern-garden.jpg", category: "receptions", ratio: 1.43, alt: { en: "Lanterns and string lights over a palm garden at dusk", ml: "സന്ധ്യയ്ക്ക് പനന്തോട്ടത്തിന് മുകളിൽ റാന്തലുകളും ദീപമാലകളും" } },
  { id: "/gallery/radha-krishna.jpg", category: "weddings", ratio: 1.53, alt: { en: "Gold wedding stage with Radha Krishna and carved pillars", ml: "രാധാകൃഷ്ണ ശിൽപവും കൊത്തുപണിയുള്ള തൂണുകളുമുള്ള സ്വർണ്ണ വിവാഹ വേദി" } },
  { id: "/gallery/rose-stage.jpg", category: "receptions", ratio: 2.09, alt: { en: "Red rose canopy above a carved gold sofa", ml: "കൊത്തുപണിയുള്ള സ്വർണ്ണ സോഫയ്ക്ക് മുകളിൽ ചുവന്ന റോസാപ്പൂക്കൾ" } },
  { id: "/gallery/gold-entrance.jpg", category: "weddings", ratio: 1.34, alt: { en: "Gold carved entrance arch with an oval welcome board", ml: "സ്വർണ്ണ കൊത്തുപണിയുള്ള പ്രവേശന കമാനവും സ്വാഗത ബോർഡും" } },
  { id: "/gallery/monogram.jpg", category: "engagements", ratio: 1.32, alt: { en: "White flower crescents around the couple's initials", ml: "ദമ്പതികളുടെ പേരിന്റെ ആദ്യാക്ഷരങ്ങൾക്ക് ചുറ്റും വെള്ളപ്പൂക്കൾ" } },
  { id: "/gallery/inauguration.jpg", category: "corporate", ratio: 2.24, alt: { en: "Inauguration stage with a tall brass lamp and podium", ml: "നിലവിളക്കും പ്രസംഗപീഠവും ഒരുക്കിയ ഉദ്ഘാടന വേദി" } },
  { id: "/gallery/gold-krishna.jpg", category: "weddings", ratio: 2.03, alt: { en: "Gold carved panels and red roses around Radha Krishna", ml: "രാധാകൃഷ്ണ ശിൽപത്തിന് ചുറ്റും സ്വർണ്ണ പാനലുകളും ചുവന്ന റോസാപ്പൂക്കളും" } },

  // Samples, for the kinds of work we have no photographs of yet
  { id: "1744891470493-44321ef136a2", category: "other", ratio: 1.5, alt: { en: "Outdoor Mehendi lounge with colourful canopies", ml: "വർണ്ണത്തുണികളാൽ ഒരുക്കിയ തുറന്ന മെഹന്ദി വേദി" } },
  { id: "1741969494307-55394e3e4071", category: "birthdays", ratio: 1.5, alt: { en: "Pink balloon birthday décor with cake table", ml: "കേക്ക് മേശയോടെ പിങ്ക് ബലൂൺ ജന്മദിന അലങ്കാരം" } },
  { id: "1789971649652-ae5dfeeaa7b4", category: "other", ratio: 0.67, alt: { en: "Hanging marigold and jasmine garlands", ml: "തൂങ്ങിക്കിടക്കുന്ന ജമന്തി, മുല്ലപ്പൂ മാലകൾ" } },
  { id: "1577083753695-e010191bacb5", category: "other", ratio: 1.5, alt: { en: "Lit clay lamps surrounded by petals", ml: "പൂവിതളുകൾക്കിടയിൽ കത്തിച്ച മൺചിരാതുകൾ" } },
  { id: "1758870041148-31d28fdf34d9", category: "birthdays", ratio: 1.5, alt: { en: "Gold and white balloon arch with a lit number 18", ml: "പ്രകാശിക്കുന്ന 18 എന്ന അക്കവും സ്വർണ്ണ, വെള്ള ബലൂൺ കമാനവും" } },
  { id: "1519167758481-83f550bb49b3", category: "corporate", ratio: 1.55, alt: { en: "Ballroom set with round tables and gold chairs", ml: "വട്ടമേശകളും സ്വർണ്ണ കസേരകളും നിരത്തിയ ഹാൾ" } },
  { id: "1744891471118-f74c0453cd21", category: "other", ratio: 1.5, alt: { en: "Draped entrance for a Haldi ceremony", ml: "ഹൽദി ചടങ്ങിനായി തുണികളാൽ ഒരുക്കിയ കവാടം" } },
  { id: "1771992228898-79342c9c1c39", category: "other", ratio: 1.5, alt: { en: "Hennaed hands holding marigold garlands", ml: "ജമന്തിമാല പിടിച്ച മൈലാഞ്ചിക്കൈകൾ" } },
  { id: "1511578314322-379afb476865", category: "corporate", ratio: 1.5, alt: { en: "Conference hall set for a corporate event", ml: "കോർപ്പറേറ്റ് പരിപാടിക്കായി ഒരുക്കിയ ഹാൾ" } },
  { id: "1635192592106-77a5aacbe1a3", category: "other", ratio: 1.32, alt: { en: "Ring of lamps on a flower pookalam", ml: "പൂക്കളത്തിന് ചുറ്റും ദീപവലയം" } },
];

export function galleryPhotos(locale: Locale, items: GalleryItem[] = gallery): GalleryPhoto[] {
  return items.map((item) => ({ ...item, alt: item.alt[locale] }));
}

/** Photos on the home page: none of them appears elsewhere on it. */
const homeIds = [
  "/gallery/light-tunnel.jpg",
  "/gallery/temple-entrance.jpg",
  "/gallery/green-arches.jpg",
  "/gallery/peacock.jpg",
  "/gallery/fairy-ring.jpg",
  "/gallery/gold-krishna.jpg",
];

export function homeGallery(locale: Locale) {
  return galleryPhotos(
    locale,
    homeIds.map((id) => gallery.find((g) => g.id === id)!),
  );
}
