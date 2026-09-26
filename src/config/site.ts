/**
 * ─────────────────────────────────────────────────────────────────────
 *  SRN Decorations — business details
 * ─────────────────────────────────────────────────────────────────────
 *  This is the ONE file to edit for contact details, social links,
 *  opening hours and headline numbers. Everything on the website reads
 *  from here.
 *
 *  Anything marked `TODO` is placeholder content — replace it with the
 *  real details before the site goes live.
 *
 *  Text shown to visitors is written twice, as `{ en: "…", ml: "…" }`.
 *  (The rest of the interface text lives in src/i18n/dictionaries.)
 */

export const siteConfig = {
  name: "SRN Decorations",
  shortName: "SRN",
  legalName: "SRN Decorations",
  tagline: "Event Management & Decorations",
  /** "Let's make every celebration unforgettable" — shown as a Malayalam accent on English pages too. */
  taglineMl: "ഓരോ ആഘോഷവും അവിസ്മരണീയമാക്കാം",
  /** English description (web app manifest). Page descriptions live in the dictionaries. */
  description:
    "SRN Decorations is a Palakkad-based event management and decoration company crafting weddings, receptions, birthdays, corporate events and traditional Kerala celebrations across Palakkad, Thrissur, Malappuram and Coimbatore.",

  /**
   * Public URL of the site. Set NEXT_PUBLIC_SITE_URL once you have your own
   * domain; until then, on Vercel, the project's *.vercel.app address is used.
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://srndecorations.in"),

  // TODO: real phone number, shown on the site and used for "Call" buttons
  phone: "+91 00000 00000",
  // TODO: WhatsApp number — country code + number, digits only (e.g. 919876543210)
  whatsapp: "910000000000",
  // TODO: real email address
  email: "srndecorations@example.com",

  address: {
    // TODO: building name / street, if you want it shown publicly
    street: "",
    locality: "Palakkad",
    region: "Kerala",
    postalCode: "678001",
    country: "IN",
  },
  /** Used for the map pin and search-engine structured data. */
  geo: { lat: 10.7867, lng: 76.6548 },
  /** What Google Maps should search for in the embedded map. */
  mapQuery: "Palakkad, Kerala",

  hours: {
    label: { en: "Monday – Sunday", ml: "തിങ്കൾ – ഞായർ" },
    time: { en: "8:00 AM – 9:00 PM", ml: "രാവിലെ 8:00 – രാത്രി 9:00" },
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "08:00",
    closes: "21:00",
  },

  // TODO: paste full profile URLs. Empty links are hidden automatically.
  socials: {
    instagram: "",
    facebook: "",
    youtube: "",
  },

  // TODO: the year the business started
  foundedYear: 2010,

  // TODO: replace with real numbers
  stats: [
    { value: 15, suffix: "+", label: { en: "Years of experience", ml: "വർഷത്തെ പരിചയം" } },
    { value: 2500, suffix: "+", label: { en: "Events decorated", ml: "അലങ്കരിച്ച ഇവന്റുകൾ" } },
    { value: 1800, suffix: "+", label: { en: "Happy families", ml: "സന്തുഷ്ട കുടുംബങ്ങൾ" } },
    { value: 15, suffix: "+", label: { en: "Towns we serve", ml: "സേവനമെത്തുന്ന പട്ടണങ്ങൾ" } },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
