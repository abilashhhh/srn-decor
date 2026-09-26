import type { Locale, Localized } from "@/i18n/config";

/** Signature décor styles shown on the home page. Image: Unsplash id or "/path". */
const styleData: { image: string; palette: string[]; name: Localized; text: Localized }[] = [
  {
    image: "1577083753695-e010191bacb5",
    palette: ["#f4eedf", "#b8913f", "#fbfaf4", "#3e6b45"],
    name: { en: "Kerala Traditional", ml: "കേരളീയ പാരമ്പര്യം" },
    text: {
      en: "Kasavu drapes, brass nilavilakku, jasmine strings and banana-leaf details — the quiet grandeur of a Kerala home.",
      ml: "കസവ് തുണികൾ, ഓട്ടുനിലവിളക്ക്, മുല്ലമാലകൾ, വാഴയില അലങ്കാരം — ഒരു കേരളീയ തറവാടിന്റെ ശാന്തമായ പ്രൗഢി.",
    },
  },
  {
    image: "1761472606347-bfebc5a3e546",
    palette: ["#6b1e2a", "#c9a14a", "#f3e6cf", "#2b2320"],
    name: { en: "Royal Grandeur", ml: "രാജകീയ പ്രൗഢി" },
    text: {
      en: "Chandeliers, rich drapery, gilded frames and cascading florals — evenings that feel like a palace.",
      ml: "ഷാൻഡലിയറുകൾ, സമൃദ്ധമായ തുണിയലങ്കാരങ്ങൾ, സ്വർണ്ണ ഫ്രെയിമുകൾ, ഒഴുകിയിറങ്ങുന്ന പൂക്കൾ — ഒരു കൊട്ടാരത്തിലെന്ന പോലെ സായാഹ്നങ്ങൾ.",
    },
  },
  {
    image: "1772127822525-7eda37383b9f",
    palette: ["#f2d7d5", "#e9e2cf", "#9bb08f", "#ffffff"],
    name: { en: "Garden Romance", ml: "ഉദ്യാന ചാരുത" },
    text: {
      en: "Soft pastels, open skies, floral arches and fairy lights — made for sunset receptions and garden venues.",
      ml: "മൃദുവായ പാസ്റ്റൽ നിറങ്ങൾ, തുറന്ന ആകാശം, പുഷ്പ കമാനങ്ങൾ, ഫെയറി ലൈറ്റുകൾ — സന്ധ്യാ റിസപ്ഷനുകൾക്കും ഉദ്യാന വേദികൾക്കുമായി.",
    },
  },
  {
    image: "1780586382191-bef9c740798e",
    palette: ["#ffffff", "#e8e6e1", "#8a9a80", "#c8b79a"],
    name: { en: "Modern Minimal", ml: "ആധുനിക ലാളിത്യം" },
    text: {
      en: "Clean lines, white florals, greenery and warm light — understated, contemporary and quietly beautiful.",
      ml: "വൃത്തിയുള്ള രൂപങ്ങൾ, വെള്ളപ്പൂക്കൾ, പച്ചപ്പ്, ഇളം വെളിച്ചം — ലളിതവും സമകാലികവും നിശ്ശബ്ദമായി മനോഹരവും.",
    },
  },
];

export function getStyles(locale: Locale) {
  return styleData.map((s) => ({ image: s.image, palette: s.palette, name: s.name[locale], text: s.text[locale] }));
}

export type DecorStyle = ReturnType<typeof getStyles>[number];
