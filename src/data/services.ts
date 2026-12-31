import type { IconName } from "@/components/ui/icon";
import { otherLocale, type Locale, type Localized } from "@/i18n/config";
import type { GalleryCategory } from "@/data/gallery";

type ServiceCopy = {
  title: string;
  short: string;
  description: string;
  highlights: string[];
  includes: string[];
  idealFor: string[];
};

type ServiceData = {
  slug: string;
  icon: IconName;
  /** Gallery category this service's photos belong to. */
  category: GalleryCategory;
  /** A path in /public/gallery (our own work), or an Unsplash id (a sample). */
  image: string;
  gallery: string[];
  /** Indicative starting price in ₹ — TODO: confirm with real pricing. */
  startingFrom: number;
  /** "At a glance" figures on the service page — TODO: confirm with your real numbers. */
  facts: {
    guests: [number, number];
    setupHours: [number, number];
    lead: [number, number, "weeks" | "months"];
    crew: [number, number];
  };
  /** Everything visitors read, in English and Malayalam. */
  copy: Localized<ServiceCopy>;
};

/** A service with its text in one language. */
export type Service = Omit<ServiceData, "copy"> &
  ServiceCopy & {
    /** The title in the other language, shown as a small bilingual accent. */
    titleAlt: string;
  };

const serviceData: ServiceData[] = [
  {
    slug: "wedding-decorations",
    facts: { guests: [200, 2000], setupHours: [6, 10], lead: [1, 3, "months"], crew: [10, 25] },
    icon: "gem",
    category: "weddings",
    image: "/gallery/bronze-pillars.jpg",
    gallery: [
      "/gallery/gold-mandapam.jpg",
      "/gallery/temple-entrance.jpg",
      "/gallery/radha-krishna.jpg",
      "/gallery/peacock.jpg",
      "/gallery/ganesha-roses.jpg",
      "/gallery/gold-entrance.jpg",
      "/gallery/kasavu-fan.jpg",
      "/gallery/gold-krishna.jpg",
    ],
    startingFrom: 75000,
    copy: {
      en: {
        title: "Wedding Décor",
        short: "Grand mandapams, floral canopies and stage décor that turn your muhurtham into a masterpiece.",
        description:
          "From a serene Kerala-style kalyana mandapam draped in jasmine and kasavu, to a grand North Indian-inspired stage with chandeliers — we design, build and style every inch of your wedding venue. Our team handles the concept, fabrication, fresh flowers and on-the-day coordination so your family can simply be present.",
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
          "On-day coordination and dismantling",
        ],
        idealFor: ["Hindu weddings", "Christian weddings", "Nikah ceremonies", "Destination weddings"],
      },
      ml: {
        title: "വിവാഹ അലങ്കാരം",
        short: "നിങ്ങളുടെ മുഹൂർത്തത്തെ ഒരു കലാസൃഷ്ടിയാക്കുന്ന ഗംഭീര മണ്ഡപങ്ങളും പുഷ്പ മേലാപ്പുകളും സ്റ്റേജ് അലങ്കാരങ്ങളും.",
        description:
          "മുല്ലപ്പൂവും കസവും അണിഞ്ഞ ശാന്തസുന്ദരമായ കേരളീയ കല്യാണ മണ്ഡപം മുതൽ ഷാൻഡലിയറുകളോടു കൂടിയ ഉത്തരേന്ത്യൻ ശൈലിയിലുള്ള ഗംഭീര വേദി വരെ — നിങ്ങളുടെ വിവാഹവേദിയുടെ ഓരോ ഇഞ്ചും ഞങ്ങൾ ഡിസൈൻ ചെയ്ത്, നിർമ്മിച്ച്, അണിയിച്ചൊരുക്കുന്നു. ആശയം, നിർമ്മാണം, പുതുപ്പൂക്കൾ, അന്നേ ദിവസത്തെ ഏകോപനം — എല്ലാം ഞങ്ങളുടെ ടീം നോക്കുന്നതിനാൽ നിങ്ങളുടെ കുടുംബത്തിന് ആ നിമിഷങ്ങളിൽ പൂർണ്ണമായി പങ്കുചേരാം.",
        highlights: [
          "പരമ്പരാഗത കേരളീയ & സമകാലിക മണ്ഡപങ്ങൾ",
          "പുതിയ മുല്ല, റോസ്, ജമന്തി മേലാപ്പുകൾ",
          "നിലവിളക്കും ഓട്ടുപാത്ര പൈതൃക ഒരുക്കങ്ങളും",
          "വധൂവരന്മാരുടെ ഗംഭീര പ്രവേശനം",
        ],
        includes: [
          "തീം കൺസൾട്ടേഷനും മൂഡ് ബോർഡും",
          "മണ്ഡപം / സ്റ്റേജ് ഡിസൈനും നിർമ്മാണവും",
          "പ്രവേശന കമാനവും പാത അലങ്കാരവും",
          "സീലിംഗ് ഡ്രേപ്പുകൾ, സീറ്റ് കവറുകൾ, ഇടനാഴി അലങ്കാരം",
          "അന്നേ ദിവസത്തെ ഏകോപനവും അഴിച്ചുമാറ്റലും",
        ],
        idealFor: ["ഹിന്ദു വിവാഹങ്ങൾ", "ക്രിസ്ത്യൻ വിവാഹങ്ങൾ", "നിക്കാഹ് ചടങ്ങുകൾ", "ഡെസ്റ്റിനേഷൻ വിവാഹങ്ങൾ"],
      },
    },
  },
  {
    slug: "engagement-reception",
    facts: { guests: [100, 1500], setupHours: [4, 8], lead: [3, 8, "weeks"], crew: [8, 18] },
    icon: "heart",
    category: "receptions",
    image: "/gallery/marble-gold.jpg",
    gallery: [
      "/gallery/couple-walk.jpg",
      "/gallery/light-tunnel.jpg",
      "/gallery/garden-stage.jpg",
      "/gallery/white-ring.jpg",
      "/gallery/rose-side.jpg",
      "/gallery/lantern-garden.jpg",
      "/gallery/floral-arch.jpg",
      "/gallery/green-arches.jpg",
      "/gallery/monogram.jpg",
      "/gallery/fairy-ring.jpg",
      "/gallery/panthal-stage.jpg",
    ],
    startingFrom: 45000,
    copy: {
      en: {
        title: "Engagement & Reception",
        short: "Elegant backdrops, photo walls and lounge setups for evenings your guests will talk about.",
        description:
          "Receptions are where the celebration truly comes alive. We craft statement backdrops, glowing floral arches, couple lounges and dining décor that look stunning in person and even better in photographs.",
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
          "Setup and dismantling",
        ],
        idealFor: ["Engagements", "Wedding receptions", "Anniversary parties", "Sangeet nights"],
      },
      ml: {
        title: "വിവാഹനിശ്ചയം & റിസപ്ഷൻ",
        short: "അതിഥികൾ എന്നും ഓർക്കുന്ന സായാഹ്നങ്ങൾക്കായി മനോഹരമായ ബാക്ക്ഡ്രോപ്പുകളും ഫോട്ടോ വാളുകളും ലൗഞ്ച് ഒരുക്കങ്ങളും.",
        description:
          "ആഘോഷം അതിന്റെ പൂർണ്ണതയിലെത്തുന്നത് റിസപ്ഷനിലാണ്. ശ്രദ്ധേയമായ ബാക്ക്ഡ്രോപ്പുകൾ, പ്രകാശിക്കുന്ന പുഷ്പ കമാനങ്ങൾ, ദമ്പതികൾക്കായുള്ള ലൗഞ്ച്, ഡൈനിംഗ് അലങ്കാരം — നേരിൽ അതിശയിപ്പിക്കുന്നതും ഫോട്ടോകളിൽ അതിലും ഭംഗിയുള്ളതുമായ ഒരുക്കങ്ങൾ.",
        highlights: [
          "മോതിരമാറ്റ വേദികളും പുഷ്പ കമാനങ്ങളും",
          "കപ്പിൾ ലൗഞ്ചും ഫോട്ടോ-വാൾ ഡിസൈനും",
          "ടേബിൾ സെന്റർപീസുകളും ഡൈനിംഗ് അലങ്കാരവും",
          "കോൾഡ്-പൈറോ, സ്പാർക്ക്ലർ എൻട്രികൾ",
        ],
        includes: [
          "ബാക്ക്ഡ്രോപ്പ് & സ്റ്റേജ് ഡിസൈൻ",
          "സ്വാഗത ബോർഡും നെയിം സൈനേജും",
          "ടേബിൾ & ബുഫെ അലങ്കാരം",
          "ഫോട്ടോ ബൂത്ത് / സെൽഫി കോർണർ",
          "സെറ്റപ്പും അഴിച്ചുമാറ്റലും",
        ],
        idealFor: ["വിവാഹനിശ്ചയങ്ങൾ", "വിവാഹ റിസപ്ഷനുകൾ", "വിവാഹ വാർഷിക പാർട്ടികൾ", "സംഗീത് രാവുകൾ"],
      },
    },
  },
  {
    slug: "haldi-mehendi",
    facts: { guests: [30, 400], setupHours: [3, 5], lead: [2, 4, "weeks"], crew: [4, 10] },
    icon: "flower",
    category: "other",
    image: "1744891471118-f74c0453cd21",
    gallery: [
      "1744891470493-44321ef136a2",
      "1771992228898-79342c9c1c39",
      "1744891470538-a80b97c8e116",
      "1789971649652-ae5dfeeaa7b4",
    ],
    startingFrom: 30000,
    copy: {
      en: {
        title: "Haldi & Mehendi",
        short: "Vibrant marigold, drapes and colour-soaked décor for the happiest rituals before the big day.",
        description:
          "Bright yellows, bold pinks and fresh marigolds — our Haldi and Mehendi setups are designed for joy, dancing and candid photographs. We create seating nooks, floral swings, hanging garlands and themed props for both intimate home functions and large gatherings.",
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
          "Setup and clean-up",
        ],
        idealFor: ["Haldi ceremonies", "Mehendi nights", "Mylanchi Kalyanam", "Pre-wedding parties"],
      },
      ml: {
        title: "ഹൽദി & മെഹന്ദി",
        short: "വലിയ ദിവസത്തിന് മുമ്പുള്ള ഏറ്റവും സന്തോഷകരമായ ചടങ്ങുകൾക്കായി ജമന്തിപ്പൂക്കളും വർണ്ണത്തുണികളും നിറഞ്ഞ അലങ്കാരം.",
        description:
          "തിളക്കമുള്ള മഞ്ഞയും കടുംപിങ്കും പുതിയ ജമന്തിപ്പൂക്കളും — ആഹ്ലാദത്തിനും നൃത്തത്തിനും സ്വാഭാവിക ഫോട്ടോകൾക്കുമായാണ് ഞങ്ങളുടെ ഹൽദി, മെഹന്ദി ഒരുക്കങ്ങൾ. വീട്ടിലെ ചെറിയ ചടങ്ങുകൾക്കും വലിയ ഒത്തുചേരലുകൾക്കും ഇരിപ്പിട കോണുകൾ, പുഷ്പ ഊഞ്ഞാലുകൾ, തൂക്കുമാലകൾ, തീം പ്രോപ്പുകൾ എന്നിവ ഞങ്ങൾ ഒരുക്കുന്നു.",
        highlights: [
          "ജമന്തി-മുല്ലപ്പൂ മാല ഇൻസ്റ്റലേഷനുകൾ",
          "പുഷ്പ ഊഞ്ഞാലുകളും ഇരിപ്പിട കോണുകളും",
          "വർണ്ണത്തുണികളും കുട മേലാപ്പുകളും",
          "വീട്ടുവേദികൾക്ക് ഇണങ്ങുന്ന ഒരുക്കങ്ങൾ",
        ],
        includes: [
          "തീം & കളർ പാലറ്റ് ആസൂത്രണം",
          "പുഷ്പ, തുണി ഇൻസ്റ്റലേഷനുകൾ",
          "വധുവിന്റെ ഇരിപ്പിടവും ഫോട്ടോ കോർണറും",
          "പ്രോപ്പുകൾ, സൈനേജ്, അലങ്കാര സാമഗ്രികൾ",
          "സെറ്റപ്പും വൃത്തിയാക്കലും",
        ],
        idealFor: ["ഹൽദി ചടങ്ങുകൾ", "മെഹന്ദി രാവുകൾ", "മൈലാഞ്ചി കല്യാണം", "വിവാഹപൂർവ പാർട്ടികൾ"],
      },
    },
  },
  {
    slug: "birthday-theme-parties",
    facts: { guests: [20, 300], setupHours: [2, 4], lead: [1, 2, "weeks"], crew: [3, 8] },
    icon: "cake",
    category: "birthdays",
    image: "/gallery/pink-frame.jpg",
    gallery: [
      "1741969494307-55394e3e4071",
      "1758870041148-31d28fdf34d9",
      "1530103862676-de8c9debad1d",
    ],
    startingFrom: 12000,
    copy: {
      en: {
        title: "Birthday & Theme Parties",
        short: "Balloon arches, themed backdrops and cake-table styling — from first birthdays to milestone 60ths.",
        description:
          "Whether it's a first birthday, a sweet sixteen or a Shashtipoorthi, we bring your theme to life with balloon art, custom backdrops, marquee letters and playful props. Kids' themes, elegant adult soirées and surprise setups — all handled end to end.",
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
        idealFor: ["First birthdays", "Kids' theme parties", "Milestone birthdays", "Surprise parties"],
      },
      ml: {
        title: "ജന്മദിന & തീം പാർട്ടികൾ",
        short: "ബലൂൺ ആർച്ചുകൾ, തീം ബാക്ക്ഡ്രോപ്പുകൾ, കേക്ക്-ടേബിൾ അലങ്കാരം — ഒന്നാം പിറന്നാൾ മുതൽ ഷഷ്ടിപൂർത്തി വരെ.",
        description:
          "ഒന്നാം പിറന്നാളായാലും സ്വീറ്റ് സിക്സ്റ്റീനായാലും ഷഷ്ടിപൂർത്തിയായാലും, ബലൂൺ ആർട്ട്, കസ്റ്റം ബാക്ക്ഡ്രോപ്പുകൾ, മാർക്വീ അക്ഷരങ്ങൾ, രസകരമായ പ്രോപ്പുകൾ എന്നിവയിലൂടെ നിങ്ങളുടെ തീമിന് ഞങ്ങൾ ജീവൻ നൽകുന്നു. കുട്ടികളുടെ തീമുകൾ, മുതിർന്നവർക്കുള്ള മനോഹരമായ പാർട്ടികൾ, സർപ്രൈസ് ഒരുക്കങ്ങൾ — എല്ലാം തുടക്കം മുതൽ ഒടുക്കം വരെ.",
        highlights: [
          "ബലൂൺ ആർച്ചുകൾ, മാലകൾ, സീലിംഗ് അലങ്കാരം",
          "കസ്റ്റം തീം ബാക്ക്ഡ്രോപ്പുകളും നെയിം ബോർഡുകളും",
          "LED മാർക്വീ അക്കങ്ങളും അക്ഷരങ്ങളും",
          "കേക്ക്-ടേബിൾ & ഡെസേർട്ട്-ടേബിൾ അലങ്കാരം",
        ],
        includes: [
          "തീം ഡിസൈൻ (കാർട്ടൂൺ, റോയൽ, പാസ്റ്റൽ തുടങ്ങിയവ)",
          "ബലൂൺ അലങ്കാരം",
          "പ്രിന്റ് ചെയ്ത ബാക്ക്ഡ്രോപ്പും സൈനേജും",
          "കേക്ക്-ടേബിൾ ഒരുക്കം",
          "പാർട്ടി പ്രോപ്പുകളും ഫോട്ടോ കോർണറും",
          "സെറ്റപ്പും വൃത്തിയാക്കലും",
        ],
        idealFor: ["ഒന്നാം പിറന്നാളുകൾ", "കുട്ടികളുടെ തീം പാർട്ടികൾ", "പ്രത്യേക ജന്മദിനങ്ങൾ", "സർപ്രൈസ് പാർട്ടികൾ"],
      },
    },
  },
  {
    slug: "baby-shower-naming",
    facts: { guests: [20, 200], setupHours: [2, 4], lead: [1, 2, "weeks"], crew: [3, 6] },
    icon: "baby",
    category: "other",
    image: "/gallery/angel-wings.jpg",
    gallery: [
      "/gallery/valakappu.jpg",
      "1768776183122-95c7d3adbf3e",
      "1768776183829-45e5f7553629",
    ],
    startingFrom: 15000,
    copy: {
      en: {
        title: "Baby Shower & Naming",
        short: "Soft pastels, cradle décor and heart-warming setups for Seemantham, Noolukettu and baby showers.",
        description:
          "Welcome the newest member of the family with décor that feels tender and joyful. From traditional Noolukettu and Namakaranam setups with a decorated cradle, to modern pastel baby showers and gender reveals — we style it all with care.",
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
        idealFor: ["Seemantham / Valakappu", "Noolukettu", "Namakaranam", "Baby showers"],
      },
      ml: {
        title: "ബേബി ഷവർ & നൂലുകെട്ട്",
        short: "സീമന്തം, നൂലുകെട്ട്, ബേബി ഷവർ എന്നിവയ്ക്കായി മൃദുവായ പാസ്റ്റൽ നിറങ്ങളും തൊട്ടിൽ അലങ്കാരവും ഹൃദ്യമായ ഒരുക്കങ്ങളും.",
        description:
          "കുടുംബത്തിലെ പുതിയ അംഗത്തെ ആർദ്രവും ആഹ്ലാദകരവുമായ അലങ്കാരങ്ങളോടെ വരവേൽക്കൂ. അലങ്കരിച്ച തൊട്ടിലോടു കൂടിയ പരമ്പരാഗത നൂലുകെട്ട്, നാമകരണ ഒരുക്കങ്ങൾ മുതൽ ആധുനിക പാസ്റ്റൽ ബേബി ഷവറുകളും ജെൻഡർ റിവീലുകളും വരെ — എല്ലാം ഞങ്ങൾ കരുതലോടെ ഒരുക്കുന്നു.",
        highlights: [
          "നൂലുകെട്ടിനായി അലങ്കരിച്ച തൊട്ടിലുകൾ",
          "പാസ്റ്റൽ ബലൂൺ ഇൻസ്റ്റലേഷനുകൾ",
          "അമ്മയാകാൻ പോകുന്നവർക്ക് പുഷ്പ ഇരിപ്പിടം",
          "ജെൻഡർ-റിവീൽ പ്രോപ്പുകൾ",
        ],
        includes: [
          "തീം & കളർ ആസൂത്രണം",
          "തൊട്ടിൽ / ഇരിപ്പിട അലങ്കാരം",
          "ബലൂൺ & പുഷ്പ അലങ്കാരം",
          "നെയിം ബോർഡോടു കൂടിയ ബാക്ക്ഡ്രോപ്പ്",
          "ഫോട്ടോ കോർണർ",
          "സെറ്റപ്പും വൃത്തിയാക്കലും",
        ],
        idealFor: ["സീമന്തം / വളകാപ്പ്", "നൂലുകെട്ട്", "നാമകരണം", "ബേബി ഷവറുകൾ"],
      },
    },
  },
  {
    slug: "corporate-events",
    facts: { guests: [50, 2000], setupHours: [6, 12], lead: [2, 6, "weeks"], crew: [8, 30] },
    icon: "briefcase",
    category: "corporate",
    image: "/gallery/inauguration.jpg",
    gallery: [
      "1519167758481-83f550bb49b3",
      "1511578314322-379afb476865",
    ],
    startingFrom: 40000,
    copy: {
      en: {
        title: "Corporate Events",
        short: "Conferences, product launches, annual days and dealer meets — professionally staged and on schedule.",
        description:
          "We partner with businesses, schools and institutions across Palakkad to deliver polished, on-brand events. Stages, branded backdrops, seating layouts and welcome areas — coordinated by a team that respects your timeline.",
        highlights: [
          "Branded stages & backdrops",
          "Seating and guest areas",
          "Registration & welcome desks",
          "School and college annual days",
        ],
        includes: [
          "Event layout planning",
          "Stage & branding",
          "Seating & registration area",
          "Floral welcome décor",
          "On-site event crew",
        ],
        idealFor: ["Conferences", "Product launches", "Annual days", "Inaugurations"],
      },
      ml: {
        title: "കോർപ്പറേറ്റ് ഇവന്റുകൾ",
        short: "കോൺഫറൻസുകൾ, പ്രൊഡക്റ്റ് ലോഞ്ചുകൾ, വാർഷികാഘോഷങ്ങൾ, ഡീലർ മീറ്റുകൾ — പ്രൊഫഷണലായി, കൃത്യസമയത്ത്.",
        description:
          "പാലക്കാട്ടെ സ്ഥാപനങ്ങൾ, സ്കൂളുകൾ, സംഘടനകൾ എന്നിവയ്ക്കൊപ്പം ചേർന്ന് അവരുടെ ബ്രാൻഡിന് ഇണങ്ങുന്ന മികച്ച ഇവന്റുകൾ ഞങ്ങൾ ഒരുക്കുന്നു. സ്റ്റേജ്, ബ്രാൻഡഡ് ബാക്ക്ഡ്രോപ്പുകൾ, ഇരിപ്പിട ക്രമീകരണം, സ്വാഗത ഇടം — എല്ലാം നിങ്ങളുടെ സമയക്രമം മാനിക്കുന്ന ഒരു ടീമിന്റെ ഏകോപനത്തിൽ.",
        highlights: [
          "ബ്രാൻഡഡ് സ്റ്റേജുകളും ബാക്ക്ഡ്രോപ്പുകളും",
          "ഇരിപ്പിടവും അതിഥികൾക്കുള്ള ഇടവും",
          "രജിസ്ട്രേഷൻ & സ്വാഗത ഡെസ്കുകൾ",
          "സ്കൂൾ, കോളേജ് വാർഷികാഘോഷങ്ങൾ",
        ],
        includes: [
          "ഇവന്റ് ലേഔട്ട് ആസൂത്രണം",
          "സ്റ്റേജ് & ബ്രാൻഡിംഗ്",
          "ഇരിപ്പിടവും രജിസ്ട്രേഷൻ ഏരിയയും",
          "പുഷ്പ സ്വാഗത അലങ്കാരം",
          "സ്ഥലത്ത് ഇവന്റ് ടീം",
        ],
        idealFor: ["കോൺഫറൻസുകൾ", "പ്രൊഡക്റ്റ് ലോഞ്ചുകൾ", "വാർഷികാഘോഷങ്ങൾ", "ഉദ്ഘാടനങ്ങൾ"],
      },
    },
  },
  {
    slug: "panthal-work",
    facts: { guests: [50, 1500], setupHours: [4, 10], lead: [1, 4, "weeks"], crew: [4, 15] },
    icon: "layers",
    category: "receptions",
    image: "/gallery/panthal-aisle.jpg",
    gallery: [
      "/gallery/panthal-stage.jpg",
      "/gallery/valakappu.jpg",
    ],
    startingFrom: 20000,
    copy: {
      en: {
        title: "Panthal Work",
        short: "A neat, decorated panthal for your house, hall or temple ground.",
        description:
          "A good panthal keeps your guests in the shade and makes the place feel ready for a function. We put it up at your home or venue, dress it with cloth and flowers to match the occasion, and take it down when the event is over.",
        highlights: ["House and wedding panthals", "Cloth ceilings and side drapes", "Decorated entrance", "Matched to your stage and flowers"],
        includes: ["Measuring the space", "Putting up the panthal", "Cloth and flower decoration", "Taking it down afterwards"],
        idealFor: ["House weddings", "Gruhapravesham", "Temple festivals", "Family functions"],
      },
      ml: {
        title: "പന്തൽ വർക്ക്",
        short: "വീട്ടിലോ ഹാളിലോ ക്ഷേത്രമുറ്റത്തോ വൃത്തിയായി അലങ്കരിച്ച പന്തൽ.",
        description:
          "നല്ലൊരു പന്തൽ അതിഥികൾക്ക് തണലും ചടങ്ങിന് ഒരു ഉത്സവഛായയും നൽകും. നിങ്ങളുടെ വീട്ടിലോ വേദിയിലോ ഞങ്ങൾ പന്തൽ ഇടും, ചടങ്ങിന് ചേരുന്ന തുണിയും പൂക്കളും കൊണ്ട് അലങ്കരിക്കും, പരിപാടി കഴിഞ്ഞാൽ അഴിച്ചുമാറ്റും.",
        highlights: ["വീട്ടിലെയും വിവാഹത്തിന്റെയും പന്തലുകൾ", "തുണി കൊണ്ടുള്ള മേൽത്തട്ടും വശങ്ങളും", "അലങ്കരിച്ച പ്രവേശന കവാടം", "സ്റ്റേജിനും പൂക്കൾക്കും ചേരുന്ന ഒരുക്കം"],
        includes: ["സ്ഥലം അളന്നുനോക്കൽ", "പന്തൽ ഇടൽ", "തുണിയും പൂക്കളും കൊണ്ടുള്ള അലങ്കാരം", "പരിപാടിക്ക് ശേഷം അഴിച്ചുമാറ്റൽ"],
        idealFor: ["വീട്ടിലെ വിവാഹങ്ങൾ", "ഗൃഹപ്രവേശം", "ക്ഷേത്രോത്സവങ്ങൾ", "കുടുംബ ചടങ്ങുകൾ"],
      },
    },
  },
  {
    slug: "traditional-festival-decor",
    facts: { guests: [20, 1000], setupHours: [2, 6], lead: [1, 3, "weeks"], crew: [3, 12] },
    icon: "lamp",
    category: "other",
    image: "1635192592106-77a5aacbe1a3",
    gallery: [
      "1577083753695-e010191bacb5",
      "1787295779632-0d3689d03b0a",
      "1789971649652-ae5dfeeaa7b4",
      "1680491026542-a99730a0e235",
      "1760192158969-fba5f503404f",
      "1787295779612-b3182bea0a81",
    ],
    startingFrom: 15000,
    copy: {
      en: {
        title: "Traditional & Festival Décor",
        short: "Onam pookalams, Gruhapravesham, temple festivals and pooja setups rooted in Kerala tradition.",
        description:
          "Kerala's traditions are at the heart of what we do. We create intricate pookalams, nilavilakku arrangements, kuruthola and plantain-leaf décor, marigold torans and temple-festival illumination — with the respect and authenticity each occasion deserves.",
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
          "Setup and clean-up",
        ],
        idealFor: ["Onam", "Gruhapravesham", "Temple utsavams", "Vishu & Diwali"],
      },
      ml: {
        title: "പരമ്പരാഗത & ഉത്സവ അലങ്കാരം",
        short: "കേരള പാരമ്പര്യത്തിൽ വേരൂന്നിയ ഓണപ്പൂക്കളങ്ങൾ, ഗൃഹപ്രവേശം, ക്ഷേത്രോത്സവങ്ങൾ, പൂജാ ഒരുക്കങ്ങൾ.",
        description:
          "കേരളത്തിന്റെ പാരമ്പര്യങ്ങളാണ് ഞങ്ങളുടെ പ്രവർത്തനത്തിന്റെ ഹൃദയം. മനോഹരമായ പൂക്കളങ്ങൾ, നിലവിളക്ക് ഒരുക്കങ്ങൾ, കുരുത്തോല-വാഴയില അലങ്കാരം, ജമന്തി തോരണങ്ങൾ, ക്ഷേത്രോത്സവ ദീപാലങ്കാരം — ഓരോ അവസരവും അർഹിക്കുന്ന ആദരവോടെയും തനിമയോടെയും ഞങ്ങൾ ഒരുക്കുന്നു.",
        highlights: [
          "ഓണപ്പൂക്കളവും ഓഫീസ് ആഘോഷങ്ങളും",
          "ഗൃഹപ്രവേശ അലങ്കാരം",
          "ക്ഷേത്ര, പള്ളി പെരുന്നാൾ ദീപാലങ്കാരം",
          "കുരുത്തോല, വാഴയില & തോരണ പണികൾ",
        ],
        includes: [
          "പരമ്പരാഗത അലങ്കാര കൂടിയാലോചന",
          "പൂക്കളം / പുഷ്പ രംഗോലി",
          "നിലവിളക്കും ഓട്ടുപാത്ര ഒരുക്കങ്ങളും",
          "പ്രവേശന തോരണവും മാലകളും",
          "സെറ്റപ്പും വൃത്തിയാക്കലും",
        ],
        idealFor: ["ഓണം", "ഗൃഹപ്രവേശം", "ക്ഷേത്രോത്സവങ്ങൾ", "വിഷുവും ദീപാവലിയും"],
      },
    },
  },
];

function localize({ copy, ...data }: ServiceData, locale: Locale): Service {
  return { ...data, ...copy[locale], titleAlt: copy[otherLocale(locale)].title };
}

/** Every service's slug, for static page generation. */
export const serviceSlugs = serviceData.map((s) => s.slug);

export function getServices(locale: Locale) {
  return serviceData.map((s) => localize(s, locale));
}

export function getService(locale: Locale, slug: string) {
  const service = serviceData.find((s) => s.slug === slug);
  return service ? localize(service, locale) : undefined;
}

/** Event types offered in the enquiry forms: every service, plus "Other". */
export function eventTypeOptions(locale: Locale, other: string) {
  return [...getServices(locale).map((s) => s.title), other];
}
