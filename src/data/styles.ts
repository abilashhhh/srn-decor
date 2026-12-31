import type { Locale, Localized } from "@/i18n/config";

export type DecorStyleId = "kerala" | "royal" | "garden" | "minimal";

/** Signature décor styles shown on the home page. Image: Unsplash id or "/path". */
const styleData: { id: DecorStyleId; image: string; position?: string; palette: string[]; name: Localized }[] = [
  {
    id: "kerala",
    image: "/gallery/temple-entrance.jpg",
    palette: ["#f4eedf", "#b8913f", "#fbfaf4", "#3e6b45"],
    name: { en: "Kerala Traditional", ml: "തനി കേരളീയം" },
  },
  {
    id: "royal",
    image: "/gallery/ganesha-roses.jpg",
    palette: ["#6b1e2a", "#c9a14a", "#f3e6cf", "#2b2320"],
    name: { en: "Royal Grandeur", ml: "രാജകീയം" },
  },
  {
    id: "garden",
    image: "/gallery/garden-stage.jpg",
    palette: ["#f2d7d5", "#e9e2cf", "#9bb08f", "#ffffff"],
    name: { en: "Garden Romance", ml: "പൂന്തോട്ടം" },
  },
  {
    id: "minimal",
    image: "/gallery/monogram.jpg",
    position: "68% 50%",
    palette: ["#ffffff", "#e8e6e1", "#8a9a80", "#c8b79a"],
    name: { en: "Modern Minimal", ml: "ലളിതം, സുന്ദരം" },
  },
];

export function getStyles(locale: Locale) {
  return styleData.map((s) => ({ id: s.id, image: s.image, position: s.position, palette: s.palette, name: s.name[locale] }));
}

export type DecorStyle = ReturnType<typeof getStyles>[number];
