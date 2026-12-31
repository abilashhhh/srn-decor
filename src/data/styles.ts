import type { Locale, Localized } from "@/i18n/config";

export type DecorStyleId = "kerala" | "royal" | "garden" | "minimal";

/** Signature décor styles shown on the home page. Image: Unsplash id or "/path". */
const styleData: { id: DecorStyleId; image: string; position?: string; palette: string[]; name: Localized; text: Localized }[] = [
  {
    id: "kerala",
    image: "/gallery/temple-entrance.jpg",
    palette: ["#f4eedf", "#b8913f", "#fbfaf4", "#3e6b45"],
    name: { en: "Kerala Traditional", ml: "കേരളീയ പാരമ്പര്യം" },
    text: {
      en: "Carved doorways, fresh roses and a Ganesha to welcome guests.",
      ml: "കൊത്തുപണിയുള്ള കവാടവും റോസാപ്പൂക്കളും അതിഥികളെ വരവേൽക്കുന്ന ഗണപതിയും.",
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
    image: "/gallery/garden-stage.jpg",
    palette: ["#f2d7d5", "#e9e2cf", "#9bb08f", "#ffffff"],
    name: { en: "Garden Romance", ml: "ഉദ്യാന ചാരുത" },
    text: {
      en: "Open skies, palm trees and fresh flowers.",
      ml: "തുറന്ന ആകാശവും പനകളും പുതുപ്പൂക്കളും.",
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
