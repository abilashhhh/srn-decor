/**
 * Budget estimator pricing.
 *
 * TODO: these numbers are illustrative placeholders. Update them to match
 * SRN Decorations' real pricing — the estimator on the website recalculates
 * automatically.
 */

export type EstimatorEvent = {
  id: string;
  label: string;
  /** Base décor package price in ₹ for the "Classic" tier. */
  base: number;
  /** Extra ₹ per guest (seating décor, table styling, etc). */
  perGuest: number;
  /** Matching service page slug (see data/services.ts). */
  service: string;
};

export const estimatorEvents: EstimatorEvent[] = [
  { id: "wedding", label: "Wedding", base: 75000, perGuest: 60, service: "wedding-decorations" },
  { id: "reception", label: "Engagement / Reception", base: 45000, perGuest: 50, service: "engagement-reception" },
  { id: "haldi", label: "Haldi / Mehendi", base: 30000, perGuest: 35, service: "haldi-mehendi" },
  { id: "birthday", label: "Birthday Party", base: 12000, perGuest: 25, service: "birthday-theme-parties" },
  { id: "baby", label: "Baby Shower / Noolukettu", base: 15000, perGuest: 25, service: "baby-shower-naming" },
  { id: "corporate", label: "Corporate Event", base: 40000, perGuest: 45, service: "corporate-events" },
  { id: "traditional", label: "Housewarming / Festival", base: 15000, perGuest: 20, service: "traditional-festival-decor" },
];

export const estimatorTiers = [
  { id: "classic", label: "Classic", multiplier: 1, blurb: "Elegant essentials, beautifully done" },
  { id: "premium", label: "Premium", multiplier: 1.6, blurb: "Richer florals, lighting & detailing" },
  { id: "royal", label: "Royal", multiplier: 2.6, blurb: "Statement installations, no compromises" },
] as const;

export type EstimatorTierId = (typeof estimatorTiers)[number]["id"];

export const estimatorAddons = [
  { id: "entrance", label: "Entrance arch & pathway", price: 8000 },
  { id: "floral", label: "Fresh-flower upgrade", price: 20000 },
  { id: "lighting", label: "Fairy & ambient lighting", price: 12000 },
  { id: "sound", label: "Sound system & DJ", price: 15000 },
  { id: "led", label: "LED video wall", price: 18000 },
  { id: "photobooth", label: "Photo booth / selfie wall", price: 7000 },
  { id: "balloons", label: "Balloon décor", price: 6000 },
  { id: "pyro", label: "Cold-pyro grand entry", price: 10000 },
  { id: "traditional", label: "Nilavilakku & traditional setup", price: 5000 },
] as const;

export type EstimatorAddonId = (typeof estimatorAddons)[number]["id"];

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

  const core = (event.base + event.perGuest * guests) * tier.multiplier;
  const total = core + addonTotal;
  const round = (n: number) => Math.round(n / 500) * 500;

  return { low: round(total * 0.88), high: round(total * 1.12), event, tier };
}
