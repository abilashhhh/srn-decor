import type { IconName } from "@/components/ui/icon";
import type { GalleryCategory } from "@/data/gallery";

export type Service = {
  slug: string;
  title: string;
  /** Malayalam name shown as an accent. */
  titleMl: string;
  icon: IconName;
  /** Gallery category this service's photos belong to. */
  category: GalleryCategory;
  short: string;
  description: string;
  /** Unsplash photo id (see `unsplash()` in lib/utils). Swap for your own photos in /public. */
  image: string;
  gallery: string[];
  highlights: string[];
  includes: string[];
  /** Indicative starting price in ₹ — TODO: confirm with real pricing. */
  startingFrom: number;
  idealFor: string[];
};

export const services: Service[] = [
  {
    slug: "wedding-decorations",
    title: "Wedding Decor",
    titleMl: "കല്യാണം",
    icon: "gem",
    category: "Weddings",
    short:
      "Grand mandapams, floral canopies and stage décor that turn your muhurtham into a masterpiece.",
    description:
      "From a serene Kerala-style kalyana mandapam draped in jasmine and kasavu, to a grand North Indian-inspired stage with chandeliers — we design, build and style every inch of your wedding venue. Our team handles the concept, fabrication, fresh flowers, lighting and on-the-day coordination so your family can simply be present.",
    image: "1587271636175-90d58cdad458",
    gallery: [
      "1587271407850-8d438ca9fdf2",
      "1756190564669-215843660e93",
      "1761472606347-bfebc5a3e546",
      "1744805624954-a6686543c3ff",
      "1772127822562-a898d9f5733c",
      "1760080839536-1936f4ec2c23",
    ],
    highlights: [
      "Traditional Kerala & contemporary mandapams",
      "Fresh jasmine, rose & marigold canopies",
      "Nilavilakku and brass heritage setups",
      "Grand bride & groom entry styling",
    ],
    includes: [
      "Theme consultation & mood board",
      "Mandapam / stage design and build",
      "Entrance arch & pathway décor",
      "Ceiling drapes, seating covers & aisle styling",
      "Ambient, stage & fairy lighting",
      "On-day coordination and dismantling",
    ],
    startingFrom: 75000,
    idealFor: ["Hindu weddings", "Christian weddings", "Nikah ceremonies", "Destination weddings"],
  },
  {
    slug: "engagement-reception",
    title: "Engagement & Reception",
    titleMl: "വിവാഹനിശ്ചയം",
    icon: "heart",
    category: "Receptions",
    short:
      "Elegant backdrops, photo walls and lounge setups for evenings your guests will talk about.",
    description:
      "Receptions are where the celebration truly comes alive. We craft statement backdrops, glowing floral arches, couple lounges, dining décor and dramatic lighting that looks stunning in person and even better in photographs.",
    image: "1727430256509-0f897d6f4765",
    gallery: [
      "1744804298431-57953e4eaba0",
      "1744804298565-a25360f791ec",
      "1772127822525-7eda37383b9f",
      "1772127822514-682aeffcc0d3",
      "1519167758481-83f550bb49b3",
      "1744804298564-92600fc82879",
    ],
    highlights: [
      "Ring ceremony stages & floral arches",
      "Couple lounge and photo-wall design",
      "Table centrepieces & dining décor",
      "Cold-pyro and sparkler entries",
    ],
    includes: [
      "Backdrop & stage design",
      "Welcome board and name signage",
      "Table & buffet styling",
      "Photo booth / selfie corner",
      "Lighting & sound coordination",
      "Setup and dismantling",
    ],
    startingFrom: 45000,
    idealFor: ["Engagements", "Wedding receptions", "Anniversary parties", "Sangeet nights"],
  },
  {
    slug: "haldi-mehendi",
    title: "Haldi & Mehendi",
    titleMl: "ഹൽദി & മെഹന്ദി",
    icon: "flower",
    category: "Haldi & Mehendi",
    short:
      "Vibrant marigold, drapes and colour-soaked décor for the happiest rituals before the big day.",
    description:
      "Bright yellows, bold pinks and fresh marigolds — our Haldi and Mehendi setups are designed for joy, dancing and candid photographs. We create seating nooks, floral swings, hanging garlands and themed props for both intimate home functions and large gatherings.",
    image: "1744891471118-f74c0453cd21",
    gallery: [
      "1744891470493-44321ef136a2",
      "1771992228898-79342c9c1c39",
      "1744891470538-a80b97c8e116",
      "1789971649652-ae5dfeeaa7b4",
    ],
    highlights: [
      "Marigold & jasmine garland installations",
      "Floral swings and seating nooks",
      "Colourful drapes & umbrella canopies",
      "Home-venue friendly setups",
    ],
    includes: [
      "Theme & colour palette planning",
      "Floral and drape installations",
      "Bride's seating & photo corner",
      "Props, signage and décor accessories",
      "Lighting for evening functions",
      "Setup and clean-up",
    ],
    startingFrom: 30000,
    idealFor: ["Haldi ceremonies", "Mehendi nights", "Mylanchi Kalyanam", "Pre-wedding parties"],
  },
  {
    slug: "birthday-theme-parties",
    title: "Birthday & Theme Parties",
    titleMl: "ജന്മദിനം",
    icon: "cake",
    category: "Birthdays",
    short:
      "Balloon arches, themed backdrops and cake-table styling — from first birthdays to milestone 60ths.",
    description:
      "Whether it's a first birthday, a sweet sixteen or a Shashtipoorthi, we bring your theme to life with balloon art, custom backdrops, marquee letters and playful props. Kids' themes, elegant adult soirées and surprise setups — all handled end to end.",
    image: "1741969494307-55394e3e4071",
    gallery: [
      "1758870041148-31d28fdf34d9",
      "1643175816971-a463dee6ae61",
      "1560128411-79892dd93bf8",
      "1530103862676-de8c9debad1d",
      "1464349095431-e9a21285b5f3",
      "1602631985686-1bb0e6a8696e",
    ],
    highlights: [
      "Balloon arches, garlands & ceiling décor",
      "Custom-themed backdrops & name boards",
      "LED marquee numbers and letters",
      "Cake-table & dessert-table styling",
    ],
    includes: [
      "Theme design (cartoon, royal, pastel & more)",
      "Balloon decoration",
      "Printed backdrop & signage",
      "Cake-table setup",
      "Party props and photo corner",
      "Setup and clean-up",
    ],
    startingFrom: 12000,
    idealFor: ["First birthdays", "Kids' theme parties", "Milestone birthdays", "Surprise parties"],
  },
  {
    slug: "baby-shower-naming",
    title: "Baby Shower & Naming",
    titleMl: "നൂലുകെട്ട്",
    icon: "baby",
    category: "Baby Showers",
    short:
      "Soft pastels, cradle décor and heart-warming setups for Seemantham, Noolukettu and baby showers.",
    description:
      "Welcome the newest member of the family with décor that feels tender and joyful. From traditional Noolukettu and Namakaranam setups with a decorated cradle, to modern pastel baby showers and gender reveals — we style it all with care.",
    image: "1768776183122-95c7d3adbf3e",
    gallery: [
      "1644785421448-e1b038f2381e",
      "1780586382191-bef9c740798e",
      "1768776183829-45e5f7553629",
    ],
    highlights: [
      "Decorated cradles for Noolukettu",
      "Pastel balloon installations",
      "Mom-to-be seating & floral chair",
      "Gender-reveal props",
    ],
    includes: [
      "Theme & colour planning",
      "Cradle / seating decoration",
      "Balloon & floral décor",
      "Backdrop with name board",
      "Photo corner",
      "Setup and clean-up",
    ],
    startingFrom: 15000,
    idealFor: ["Seemantham / Valakappu", "Noolukettu", "Namakaranam", "Baby showers"],
  },
  {
    slug: "corporate-events",
    title: "Corporate Events",
    titleMl: "കോർപ്പറേറ്റ്",
    icon: "briefcase",
    category: "Corporate",
    short:
      "Conferences, product launches, annual days and dealer meets — professionally staged and on schedule.",
    description:
      "We partner with businesses, schools and institutions across Palakkad to deliver polished, on-brand events. Stage and truss setups, branded backdrops, LED screens, seating layouts, sound and lighting — coordinated by a team that respects your timeline.",
    image: "1511578314322-379afb476865",
    gallery: [
      "1540575467063-178a50c2df87",
      "1544531586-fde5298cdd40",
      "1531058020387-3be344556be6",
      "1475721027785-f74eccf877e2",
    ],
    highlights: [
      "Branded stages & backdrops",
      "LED walls, projectors & sound",
      "Registration & welcome desks",
      "School and college annual days",
    ],
    includes: [
      "Event layout planning",
      "Stage, truss & branding",
      "Audio-visual setup",
      "Seating & registration area",
      "Floral welcome décor",
      "On-site event crew",
    ],
    startingFrom: 40000,
    idealFor: ["Conferences", "Product launches", "Annual days", "Inaugurations"],
  },
  {
    slug: "stage-lighting-sound",
    title: "Stage, Lighting & Sound",
    titleMl: "സ്റ്റേജ് & ലൈറ്റ്",
    icon: "lightbulb",
    category: "Stage & Lights",
    short:
      "Professional stages, intelligent lighting, LED walls and crystal-clear sound for any scale.",
    description:
      "Great décor deserves great light. Our in-house lighting and sound team designs moving-head light shows, warm fairy-light canopies, uplighting for venues and clear PA systems for speeches, performances and DJ nights.",
    image: "1470229722913-7c0e2dbbafd3",
    gallery: [
      "1514525253161-7a46d19cd819",
      "1459749411175-04bf5292ceea",
      "1492684223066-81342ee5ff30",
      "1533174072545-7a4b6ad7a6c3",
    ],
    highlights: [
      "Moving-head & wash lighting",
      "Fairy-light canopies and uplighting",
      "LED video walls",
      "PA systems, DJ & live-band support",
    ],
    includes: [
      "Stage fabrication",
      "Lighting design & operation",
      "Sound system with technician",
      "LED wall / projector",
      "Power backup coordination",
      "Setup and dismantling",
    ],
    startingFrom: 20000,
    idealFor: ["Cultural programmes", "DJ nights", "Temple festivals", "Stage shows"],
  },
  {
    slug: "traditional-festival-decor",
    title: "Traditional & Festival Décor",
    titleMl: "പരമ്പരാഗതം",
    icon: "lamp",
    category: "Traditional",
    short:
      "Onam pookalams, Gruhapravesham, temple festivals and pooja setups rooted in Kerala tradition.",
    description:
      "Kerala's traditions are at the heart of what we do. We create intricate pookalams, nilavilakku arrangements, kuruthola and plantain-leaf décor, marigold torans and temple-festival illumination — with the respect and authenticity each occasion deserves.",
    image: "1787295779632-0d3689d03b0a",
    gallery: [
      "1789971649652-ae5dfeeaa7b4",
      "1577083753695-e010191bacb5",
      "1635192592106-77a5aacbe1a3",
      "1680491026542-a99730a0e235",
      "1760192158969-fba5f503404f",
      "1787295779612-b3182bea0a81",
    ],
    highlights: [
      "Onam pookalam & office celebrations",
      "Gruhapravesham (housewarming) décor",
      "Temple & church festival illumination",
      "Kuruthola, plantain-leaf & toran work",
    ],
    includes: [
      "Traditional décor consultation",
      "Pookalam / flower rangoli",
      "Nilavilakku & brass arrangements",
      "Entrance toran & garlands",
      "Festival lighting",
      "Setup and clean-up",
    ],
    startingFrom: 15000,
    idealFor: ["Onam", "Gruhapravesham", "Temple utsavams", "Vishu & Diwali"],
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
