import type { Locale, Localized } from "@/i18n/config";

export type DecorStyleId = "kerala" | "royal" | "garden" | "minimal";

/** Signature décor styles shown on the home page. Image: Unsplash id or "/path". */
const styleData: { id: DecorStyleId; image: string; position?: string; palette: string[]; name: Localized; text: Localized }[] = [
  {
    id: "kerala",
    image: "/gallery/valakappu.jpg",
    palette: ["#f4eedf", "#b8913f", "#fbfaf4", "#3e6b45"],
    name: { en: "Kerala Traditional", ml: "കേരളീയ പാരമ്പര്യം" },
    text: {
      en: "Banana leaf, jasmine strings and marigold.",
      ml: "വാഴയിലയും മുല്ലമാലകളും ജമന്തിയും.",
    },
  },
  {
    id: "royal",
    image: "/gallery/ganesha-roses.jpg",
    palette: ["#6b1e2a", "#c9a14a", "#f3e6cf", "#2b2320"],
    name: { en: "Royal Grandeur", ml: "രാജകീയ പ്രൗഢി" },
    text: {
      en: "Carved gold panels, tall pillars and red roses.",
      ml: "സ്വർണ്ണ കൊത്തുപണികളും ഉയർന്ന തൂണുകളും ചുവന്ന റോസാപ്പൂക്കളും.",
    },
  },
  {
    id: "garden",
    image: "/gallery/floral-arch.jpg",
    palette: ["#f2d7d5", "#e9e2cf", "#9bb08f", "#ffffff"],
    name: { en: "Garden Romance", ml: "ഉദ്യാന ചാരുത" },
    text: {
      en: "Flower arches, fresh greenery and soft light.",
      ml: "പൂക്കമാനങ്ങളും പച്ചിലകളും ഇളം വെളിച്ചവും.",
    },
  },
  {
    id: "minimal",
    image: "/gallery/monogram.jpg",
    position: "68% 50%",
    palette: ["#ffffff", "#e8e6e1", "#8a9a80", "#c8b79a"],
    name: { en: "Modern Minimal", ml: "ആധുനിക ലാളിത്യം" },
    text: {
      en: "White flowers, greenery and clean lines.",
      ml: "വെള്ളപ്പൂക്കളും പച്ചപ്പും ലളിതമായ രൂപങ്ങളും.",
    },
  },
];

export function getStyles(locale: Locale) {
  return styleData.map((s) => ({ id: s.id, image: s.image, position: s.position, palette: s.palette, name: s.name[locale], text: s.text[locale] }));
}

export type DecorStyle = ReturnType<typeof getStyles>[number];
