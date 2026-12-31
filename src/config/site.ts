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

type Stat = { value: number; suffix: string; label: { en: string; ml: string } };

export const siteConfig = {
  name: "SRN Decorations",
  shortName: "SRN",
  legalName: "SRN Decorations",
  tagline: "Event Management & Decorations",
  /** The main lines of work, as printed on SRN's own posters. */
  work: {
    en: ["Event management", "Stage decoration", "Panthal work", "Generators"],
    ml: ["ഇവന്റ് മാനേജ്മെന്റ്", "സ്റ്റേജ് അലങ്കാരം", "പന്തൽ പണി", "ജനറേറ്റർ"],
  },
  /** English description (web app manifest). Page descriptions live in the dictionaries. */
  description:
    "SRN Decorations is a Palakkad-based event management and decoration company crafting weddings, receptions, birthdays, meetings, functions and traditional Kerala celebrations across Palakkad, Thrissur, Malappuram and Coimbatore.",

  /**
   * Public URL of the site. Set NEXT_PUBLIC_SITE_URL once you have your own
   * domain; until then, on Vercel, the project's *.vercel.app address is used.
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://srndecorations.in"),

  /*
   * TODO: real contact details. While one of these is empty, every button
   * and link that would use it stays hidden, so no visitor can call or
   * message a number that isn't yours.
   */
  /** Shown on the site and used for "Call" buttons, e.g. "+91 98765 43210". */
  phone: "+91 94476 20226" as string,
  /** Country code + number, digits only, e.g. "919876543210". */
  whatsapp: "919447620226" as string,
  email: "" as string,

  address: {
    // TODO: building name / street, if you want it shown publicly
    street: "",
    locality: "Chittilamchery",
    district: "Palakkad",
    region: "Kerala",
    postalCode: "678704",
    country: "IN",
  },
  /** The address as visitors read it. */
  addressLine: { en: "Chittilamchery, Palakkad, Kerala 678704", ml: "ചിറ്റിലഞ്ചേരി, പാലക്കാട് 678704" },
  /** The real spot, from the Google Maps listing. Used for the map and search-engine structured data. */
  geo: { lat: 10.5992953, lng: 76.5528903 },
  /** Opens the Google Maps listing: the "Get directions" links. */
  mapsUrl: "https://maps.app.goo.gl/4YUNJ7dkUV6kC1rq5",

  hours: {
    label: { en: "Monday – Sunday", ml: "തിങ്കൾ – ഞായർ" },
    time: { en: "8:00 AM – 9:00 PM", ml: "രാവിലെ 8:00 – രാത്രി 9:00" },
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "08:00",
    closes: "21:00",
  },

  // TODO: paste full profile URLs. Empty links are hidden automatically.
  socials: {
    instagram: "" as string,
    facebook: "" as string,
    youtube: "" as string,
  },

  /** Who made this website: the credit at the foot of every page. */
  developer: { name: "Risingbough", url: "https://www.instagram.com/risingbough/" },

  /** TODO: Google Business Profile links. `reviewUrl` is the "write a review" link you can send to customers. */
  google: { profileUrl: "" as string, reviewUrl: "" as string },

  /** TODO: the year the business started. Hidden while it is null. */
  foundedYear: null as number | null,

  /** TODO: headline numbers, once you can stand behind them. The row is hidden while this is empty. */
  stats: [] as Stat[],

  /**
   * Sections that are switched off. Set one to true to bring it back.
   * With both off, /packages leads to the services page.
   */
  show: {
    /** Classic, Premium and Royal. */
    packages: false as boolean,
    /** The budget estimator. It shows calculated prices. */
    estimator: false as boolean,
  },

  /**
   * Set each of these to true once you have checked the matching values.
   * Until then the website leaves them out or labels them clearly.
   */
  confirmed: {
    /** Prices in the packages and estimator sections, if those are switched on. No other page shows prices. */
    prices: false as boolean,
    /** Guest, crew and set-up figures in data/services.ts. */
    facts: false as boolean,
  },
} as const;

export type SiteConfig = typeof siteConfig;
