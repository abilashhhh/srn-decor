/**
 * Gallery photos.
 *
 * TODO: these are free Unsplash stock photos used as placeholders.
 * Replace them with photos of SRN Decorations' own work before launch —
 * put the files in /public/gallery and use e.g. src: "/gallery/wedding-01.jpg".
 */

export const galleryCategories = [
  "Weddings",
  "Receptions",
  "Haldi & Mehendi",
  "Birthdays",
  "Baby Showers",
  "Corporate",
  "Stage & Lights",
  "Traditional",
] as const;

export type GalleryCategory = (typeof galleryCategories)[number];

export type GalleryItem = {
  /** Unsplash id, or a path starting with "/" for local images. */
  id: string;
  alt: string;
  category: GalleryCategory;
  shape: "tall" | "wide" | "square";
};

export const gallery: GalleryItem[] = [
  { id: "1587271407850-8d438ca9fdf2", alt: "Grand wedding stage with floral canopy and chandeliers", category: "Weddings", shape: "wide" },
  { id: "1587271636175-90d58cdad458", alt: "Floral mandapam canopy for a traditional wedding", category: "Weddings", shape: "tall" },
  { id: "1789971649652-ae5dfeeaa7b4", alt: "Hanging marigold and jasmine garlands", category: "Traditional", shape: "tall" },
  { id: "1741969494307-55394e3e4071", alt: "Pink balloon birthday décor with cake table", category: "Birthdays", shape: "square" },
  { id: "1744805624954-a6686543c3ff", alt: "Stage decorated with golden hanging installations at dusk", category: "Weddings", shape: "tall" },
  { id: "1727430256509-0f897d6f4765", alt: "Couple exchanging rings under falling petals", category: "Receptions", shape: "wide" },
  { id: "1744891471118-f74c0453cd21", alt: "Colourful drape entrance for a Haldi ceremony", category: "Haldi & Mehendi", shape: "square" },
  { id: "1470229722913-7c0e2dbbafd3", alt: "Concert stage lighting over a crowd", category: "Stage & Lights", shape: "wide" },
  { id: "1577083753695-e010191bacb5", alt: "Lit clay oil lamps surrounded by flower petals", category: "Traditional", shape: "square" },
  { id: "1768776183122-95c7d3adbf3e", alt: "Illuminated BABY letters with pastel balloons", category: "Baby Showers", shape: "wide" },
  { id: "1756190564669-215843660e93", alt: "Bride and groom walking under a floral palace arch", category: "Weddings", shape: "tall" },
  { id: "1772127822525-7eda37383b9f", alt: "Outdoor reception with draped white canopy", category: "Receptions", shape: "wide" },
  { id: "1771992228898-79342c9c1c39", alt: "Henna hands holding marigold garlands", category: "Haldi & Mehendi", shape: "tall" },
  { id: "1758870041148-31d28fdf34d9", alt: "Gold and white balloon setup with LED number 18", category: "Birthdays", shape: "square" },
  { id: "1511578314322-379afb476865", alt: "Conference hall set up for a corporate event", category: "Corporate", shape: "wide" },
  { id: "1787295779632-0d3689d03b0a", alt: "Women in Kerala kasavu sarees arranging an Onam pookalam", category: "Traditional", shape: "square" },
  { id: "1761472606347-bfebc5a3e546", alt: "Ornate arched stage with chandeliers", category: "Weddings", shape: "square" },
  { id: "1744804298431-57953e4eaba0", alt: "Couple celebrating under a glowing floral ring with confetti", category: "Receptions", shape: "tall" },
  { id: "1514525253161-7a46d19cd819", alt: "Colourful stage lights and confetti", category: "Stage & Lights", shape: "square" },
  { id: "1644785421448-e1b038f2381e", alt: "Baby boy themed balloon décor", category: "Baby Showers", shape: "square" },
  { id: "1744891470493-44321ef136a2", alt: "Vibrant outdoor Mehendi setup with colourful canopies", category: "Haldi & Mehendi", shape: "wide" },
  { id: "1643175816971-a463dee6ae61", alt: "Happy birthday banner with gold balloons and streamers", category: "Birthdays", shape: "wide" },
  { id: "1635192592106-77a5aacbe1a3", alt: "Circle of diyas on a flower rangoli", category: "Traditional", shape: "square" },
  { id: "1540575467063-178a50c2df87", alt: "Audience at a professionally staged conference", category: "Corporate", shape: "square" },
  { id: "1760080839536-1936f4ec2c23", alt: "Bride and groom with sparklers on a decorated stage", category: "Weddings", shape: "wide" },
  { id: "1780586382191-bef9c740798e", alt: "Elegant white and clear balloon display", category: "Baby Showers", shape: "tall" },
  { id: "1772127822514-682aeffcc0d3", alt: "Outdoor reception table décor with red roses", category: "Receptions", shape: "square" },
  { id: "1459749411175-04bf5292ceea", alt: "Stage lit in warm gold with crowd", category: "Stage & Lights", shape: "tall" },
];
