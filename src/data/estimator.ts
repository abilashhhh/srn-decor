import type { Localized } from "@/i18n/config";

/**
 * Budget estimator pricing.
 *
 * TODO: these numbers are illustrative placeholders. Update them to match
 * SRN Decorations' real pricing — the estimator on the website recalculates
 * automatically. Labels are written in English (`en`) and Malayalam (`ml`).
 */

export type EstimatorEvent = {
  id: string;
  label: Localized;
  /** Base décor package price in ₹ for the "Classic" tier. */
  base: number;
  /** Extra ₹ per guest (seating décor, table styling, etc). */
  perGuest: number;
  /** Matching service page slug (see data/services.ts). */
  service: string;
};

export const estimatorEvents: EstimatorEvent[] = [
  { id: "wedding", label: { en: "Wedding", ml: "വിവാഹം" }, base: 75000, perGuest: 60, service: "wedding-decorations" },
  { id: "reception", label: { en: "Engagement / Reception", ml: "വിവാഹനിശ്ചയം / റിസപ്ഷൻ" }, base: 45000, perGuest: 50, service: "engagement-reception" },
  { id: "haldi", label: { en: "Haldi / Mehendi", ml: "ഹൽദി / മെഹന്ദി" }, base: 30000, perGuest: 35, service: "haldi-mehendi" },
  { id: "birthday", label: { en: "Birthday Party", ml: "ജന്മദിന പാർട്ടി" }, base: 12000, perGuest: 25, service: "birthday-theme-parties" },
  { id: "baby", label: { en: "Baby Shower / Noolukettu", ml: "ബേബി ഷവർ / നൂലുകെട്ട്" }, base: 15000, perGuest: 25, service: "baby-shower-naming" },
  { id: "corporate", label: { en: "Meeting or Function", ml: "യോഗം / പൊതുപരിപാടി" }, base: 40000, perGuest: 45, service: "meetings-functions" },
  { id: "traditional", label: { en: "Housewarming / Festival", ml: "ഗൃഹപ്രവേശം / ഉത്സവം" }, base: 15000, perGuest: 20, service: "traditional-festival-decor" },
];

export const estimatorTiers = [
  {
    id: "classic",
    multiplier: 1,
    label: { en: "Classic", ml: "ക്ലാസിക്" },
    blurb: { en: "Elegant essentials, beautifully done", ml: "അത്യാവശ്യമായവ, മനോഹരമായി" },
    includes: {
      en: [
        "Theme consultation",
        "Stage or backdrop styling",
        "Premium artificial florals",
        "Entrance welcome board",
        "Warm ambient lighting",
        "Setup & clean-up",
      ],
      ml: [
        "തീം കൺസൾട്ടേഷൻ",
        "സ്റ്റേജ് / ബാക്ക്ഡ്രോപ്പ് അലങ്കാരം",
        "പ്രീമിയം ആർട്ടിഫിഷ്യൽ പൂക്കൾ",
        "പ്രവേശന സ്വാഗത ബോർഡ്",
        "ഇളം ആംബിയന്റ് ലൈറ്റിംഗ്",
        "സെറ്റപ്പും വൃത്തിയാക്കലും",
      ],
    },
  },
  {
    id: "premium",
    multiplier: 1.6,
    label: { en: "Premium", ml: "പ്രീമിയം" },
    blurb: { en: "Richer florals, lighting & detailing", ml: "കൂടുതൽ പൂക്കളും ലൈറ്റിംഗും മികവും" },
    includes: {
      en: [
        "Mood board & design revisions",
        "Fresh-flower accents",
        "Entrance arch & aisle styling",
        "Designer & fairy lighting",
        "Photo corner",
        "On-site coordinator",
      ],
      ml: [
        "മൂഡ് ബോർഡും ഡിസൈൻ മാറ്റങ്ങളും",
        "പുതുപ്പൂക്കളുടെ ചാരുത",
        "പ്രവേശന കമാനവും ഇടനാഴി അലങ്കാരവും",
        "ഡിസൈനർ & ഫെയറി ലൈറ്റിംഗ്",
        "ഫോട്ടോ കോർണർ",
        "സ്ഥലത്ത് ഒരു കോർഡിനേറ്റർ",
      ],
    },
  },
  {
    id: "royal",
    multiplier: 2.6,
    label: { en: "Royal", ml: "റോയൽ" },
    blurb: { en: "Statement installations, no compromises", ml: "ഗംഭീര ഇൻസ്റ്റലേഷനുകൾ, വിട്ടുവീഴ്ചയില്ലാതെ" },
    includes: {
      en: [
        "Bespoke statement installations",
        "Fresh florals throughout",
        "Stage, lighting & sound design",
        "A grand entry moment",
        "Venue walkthrough",
        "Full-day coordination team",
      ],
      ml: [
        "പ്രത്യേകമായി രൂപകൽപ്പന ചെയ്ത ഇൻസ്റ്റലേഷനുകൾ",
        "മുഴുവനും പുതുപ്പൂക്കൾ",
        "സ്റ്റേജ്, ലൈറ്റിംഗ് & സൗണ്ട് ഡിസൈൻ",
        "ഗംഭീരമായ ഒരു പ്രവേശന നിമിഷം",
        "വേദി സന്ദർശനം",
        "ദിവസം മുഴുവൻ ഏകോപന ടീം",
      ],
    },
  },
] as const;

export type EstimatorTierId = (typeof estimatorTiers)[number]["id"];

export const estimatorAddons = [
  { id: "entrance", price: 8000, label: { en: "Entrance arch & pathway", ml: "പ്രവേശന കമാനവും പാതയും" } },
  { id: "floral", price: 20000, label: { en: "Fresh-flower upgrade", ml: "പുതുപ്പൂക്കളിലേക്ക് അപ്ഗ്രേഡ്" } },
  { id: "lighting", price: 12000, label: { en: "Fairy & ambient lighting", ml: "ഫെയറി & ആംബിയന്റ് ലൈറ്റിംഗ്" } },
  { id: "sound", price: 15000, label: { en: "Sound system & DJ", ml: "സൗണ്ട് സിസ്റ്റവും ഡിജെയും" } },
  { id: "led", price: 18000, label: { en: "LED video wall", ml: "LED വീഡിയോ വാൾ" } },
  { id: "photobooth", price: 7000, label: { en: "Photo booth / selfie wall", ml: "ഫോട്ടോ ബൂത്ത് / സെൽഫി വാൾ" } },
  { id: "balloons", price: 6000, label: { en: "Balloon décor", ml: "ബലൂൺ അലങ്കാരം" } },
  { id: "pyro", price: 10000, label: { en: "Cold-pyro grand entry", ml: "കോൾഡ്-പൈറോ ഗ്രാൻഡ് എൻട്രി" } },
  { id: "traditional", price: 5000, label: { en: "Nilavilakku & traditional setup", ml: "നിലവിളക്കും പരമ്പരാഗത ഒരുക്കവും" } },
] as const;

export type EstimatorAddonId = (typeof estimatorAddons)[number]["id"];

/** Slider for the visitor's own budget, in ₹. */
export const budgetRange = { min: 25000, max: 1000000, step: 25000, default: 200000 };

export const guestRange = { min: 25, max: 1500, step: 25, default: 250 };

/** Estimate shown as a range: ±12% around the calculated figure. */
export function estimate({
  eventId,
  tierId,
  guests,
  addons,
}: {
  eventId: string;
  tierId: EstimatorTierId;
  guests: number;
  addons: readonly EstimatorAddonId[];
}) {
  const event = estimatorEvents.find((e) => e.id === eventId) ?? estimatorEvents[0];
  const tier = estimatorTiers.find((t) => t.id === tierId) ?? estimatorTiers[0];
  const addonTotal = estimatorAddons
    .filter((a) => addons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);

  const guestCost = event.perGuest * guests;
  const core = (event.base + guestCost) * tier.multiplier;
  const total = core + addonTotal;
  const round = (n: number) => Math.round(n / 500) * 500;

  return {
    low: round(total * 0.88),
    high: round(total * 1.12),
    total,
    /** What the middle of the range is made of; the parts add up to `total`. */
    parts: { base: event.base, guests: guestCost, tier: core - event.base - guestCost, addons: addonTotal },
    event,
    tier,
  };
}
