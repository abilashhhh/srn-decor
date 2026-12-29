import type { Locale, Localized } from "@/i18n/config";

export type DecorStyleId = "kerala" | "royal" | "garden" | "minimal";

/** Signature décor styles shown on the home page. Image: Unsplash id or "/path". */
const styleData: { id: DecorStyleId; image: string; palette: string[]; name: Localized; text: Localized }[] = [
  {
    id: "kerala",
    image: "1577083753695-e010191bacb5",
    palette: ["#f4eedf", "#b8913f", "#fbfaf4", "#3e6b45"],
    name: { en: "Kerala Traditional", ml: "കേരളീയ പാരമ്പര്യം" },
    text: {
      en: "Kasavu, brass lamps, jasmine and banana leaf.",
      ml: "കസവും ഓട്ടുവിളക്കും മുല്ലപ്പൂവും വാഴയിലയും.",
    },
  },
  {
    id: "royal",
    image: "1761472606347-bfebc5a3e546",
    palette: ["#6b1e2a", "#c9a14a", "#f3e6cf", "#2b2320"],
    name: { en: "Royal Grandeur", ml: "രാജകീയ പ്രൗഢി" },
    text: {
      en: "Chandeliers, deep drapes and gilded arches.",
      ml: "ഷാൻഡലിയറുകളും കടുംനിറ തുണികളും സ്വർണ്ണ കമാനങ്ങളും.",
    },
  },
  {
    id: "garden",
    image: "1772127822525-7eda37383b9f",
    palette: ["#f2d7d5", "#e9e2cf", "#9bb08f", "#ffffff"],
    name: { en: "Garden Romance", ml: "ഉദ്യാന ചാരുത" },
    text: {
      en: "Open skies, soft pastels and fairy lights.",
      ml: "തുറന്ന ആകാശവും ഇളം നിറങ്ങളും ഫെയറി ലൈറ്റുകളും.",
    },
  },
  {
    id: "minimal",
    image: "1772127822562-a898d9f5733c",
    palette: ["#ffffff", "#e8e6e1", "#8a9a80", "#c8b79a"],
    name: { en: "Modern Minimal", ml: "ആധുനിക ലാളിത്യം" },
    text: {
      en: "White flowers, greenery and clean lines.",
      ml: "വെള്ളപ്പൂക്കളും പച്ചപ്പും ലളിതമായ രൂപങ്ങളും.",
    },
  },
];

export function getStyles(locale: Locale) {
  return styleData.map((s) => ({ id: s.id, image: s.image, palette: s.palette, name: s.name[locale], text: s.text[locale] }));
}

export type DecorStyle = ReturnType<typeof getStyles>[number];
