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
  /** Unsplash photo id (see `unsplash()` in lib/utils). Swap for your own photos in /public. */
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
    image: "1587271636175-90d58cdad458",
    gallery: [
      "1587271407850-8d438ca9fdf2",
      "1756190564669-215843660e93",
      "1761472606347-bfebc5a3e546",
      "1744805624954-a6686543c3ff",
      "1772127822562-a898d9f5733c",
      "1760080839536-1936f4ec2c23",
    ],
    startingFrom: 75000,
    copy: {
      en: {
        title: "Wedding Décor",
        short: "Grand mandapams, floral canopies and stage décor that turn your muhurtham into a masterpiece.",
        description:
          "From a serene Kerala-style kalyana mandapam draped in jasmine and kasavu, to a grand North Indian-inspired stage with chandeliers — we design, build and style every inch of your wedding venue. Our team handles the concept, fabrication, fresh flowers, lighting and on-the-day coordination so your family can simply be present.",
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
        idealFor: ["Hindu weddings", "Christian weddings", "Nikah ceremonies", "Destination weddings"],
      },
      ml: {
        title: "വിവാഹ അലങ്കാരം",
        short: "നിങ്ങളുടെ മുഹൂർത്തത്തെ ഒരു കലാസൃഷ്ടിയാക്കുന്ന ഗംഭീര മണ്ഡപങ്ങളും പുഷ്പ മേലാപ്പുകളും സ്റ്റേജ് അലങ്കാരങ്ങളും.",
        description:
          "മുല്ലപ്പൂവും കസവും അണിഞ്ഞ ശാന്തസുന്ദരമായ കേരളീയ കല്യാണ മണ്ഡപം മുതൽ ഷാൻഡലിയറുകളോടു കൂടിയ ഉത്തരേന്ത്യൻ ശൈലിയിലുള്ള ഗംഭീര വേദി വരെ — നിങ്ങളുടെ വിവാഹവേദിയുടെ ഓരോ ഇഞ്ചും ഞങ്ങൾ ഡിസൈൻ ചെയ്ത്, നിർമ്മിച്ച്, അണിയിച്ചൊരുക്കുന്നു. ആശയം, നിർമ്മാണം, പുതുപ്പൂക്കൾ, ലൈറ്റിംഗ്, അന്നേ ദിവസത്തെ ഏകോപനം — എല്ലാം ഞങ്ങളുടെ ടീം നോക്കുന്നതിനാൽ നിങ്ങളുടെ കുടുംബത്തിന് ആ നിമിഷങ്ങളിൽ പൂർണ്ണമായി പങ്കുചേരാം.",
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
          "ആംബിയന്റ്, സ്റ്റേജ് & ഫെയറി ലൈറ്റിംഗ്",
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
    image: "1727430256509-0f897d6f4765",
    gallery: [
      "1744804298431-57953e4eaba0",
      "1744804298565-a25360f791ec",
      "1772127822525-7eda37383b9f",
      "1772127822514-682aeffcc0d3",
      "1519167758481-83f550bb49b3",
      "1744804298564-92600fc82879",
    ],
    startingFrom: 45000,
    copy: {
      en: {
        title: "Engagement & Reception",
        short: "Elegant backdrops, photo walls and lounge setups for evenings your guests will talk about.",
        description:
          "Receptions are where the celebration truly comes alive. We craft statement backdrops, glowing floral arches, couple lounges, dining décor and dramatic lighting that looks stunning in person and even better in photographs.",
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
        idealFor: ["Engagements", "Wedding receptions", "Anniversary parties", "Sangeet nights"],
      },
      ml: {
        title: "വിവാഹനിശ്ചയം & റിസപ്ഷൻ",
        short: "അതിഥികൾ എന്നും ഓർക്കുന്ന സായാഹ്നങ്ങൾക്കായി മനോഹരമായ ബാക്ക്ഡ്രോപ്പുകളും ഫോട്ടോ വാളുകളും ലൗഞ്ച് ഒരുക്കങ്ങളും.",
        description:
          "ആഘോഷം അതിന്റെ പൂർണ്ണതയിലെത്തുന്നത് റിസപ്ഷനിലാണ്. ശ്രദ്ധേയമായ ബാക്ക്ഡ്രോപ്പുകൾ, പ്രകാശിക്കുന്ന പുഷ്പ കമാനങ്ങൾ, ദമ്പതികൾക്കായുള്ള ലൗഞ്ച്, ഡൈനിംഗ് അലങ്കാരം, മനോഹരമായ ലൈറ്റിംഗ് — നേരിൽ അതിശയിപ്പിക്കുന്നതും ഫോട്ടോകളിൽ അതിലും ഭംഗിയുള്ളതുമായ ഒരുക്കങ്ങൾ.",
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
          "ലൈറ്റിംഗ് & സൗണ്ട് ഏകോപനം",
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
    category: "haldi",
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
          "Lighting for evening functions",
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
          "സായാഹ്ന ചടങ്ങുകൾക്കുള്ള ലൈറ്റിംഗ്",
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
    image: "1741969494307-55394e3e4071",
    gallery: [
      "1758870041148-31d28fdf34d9",
      "1643175816971-a463dee6ae61",
      "1560128411-79892dd93bf8",
      "1530103862676-de8c9debad1d",
      "1464349095431-e9a21285b5f3",
      "1602631985686-1bb0e6a8696e",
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
    category: "babyShowers",
    image: "1768776183122-95c7d3adbf3e",
    gallery: ["1644785421448-e1b038f2381e", "1780586382191-bef9c740798e", "1768776183829-45e5f7553629"],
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
    image: "1511578314322-379afb476865",
    gallery: [
      "1540575467063-178a50c2df87",
      "1544531586-fde5298cdd40",
      "1531058020387-3be344556be6",
      "1475721027785-f74eccf877e2",
    ],
    startingFrom: 40000,
    copy: {
      en: {
        title: "Corporate Events",
        short: "Conferences, product launches, annual days and dealer meets — professionally staged and on schedule.",
        description:
          "We partner with businesses, schools and institutions across Palakkad to deliver polished, on-brand events. Stage and truss setups, branded backdrops, LED screens, seating layouts, sound and lighting — coordinated by a team that respects your timeline.",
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
        idealFor: ["Conferences", "Product launches", "Annual days", "Inaugurations"],
      },
      ml: {
        title: "കോർപ്പറേറ്റ് ഇവന്റുകൾ",
        short: "കോൺഫറൻസുകൾ, പ്രൊഡക്റ്റ് ലോഞ്ചുകൾ, വാർഷികാഘോഷങ്ങൾ, ഡീലർ മീറ്റുകൾ — പ്രൊഫഷണലായി, കൃത്യസമയത്ത്.",
        description:
          "പാലക്കാട്ടെ സ്ഥാപനങ്ങൾ, സ്കൂളുകൾ, സംഘടനകൾ എന്നിവയ്ക്കൊപ്പം ചേർന്ന് അവരുടെ ബ്രാൻഡിന് ഇണങ്ങുന്ന മികച്ച ഇവന്റുകൾ ഞങ്ങൾ ഒരുക്കുന്നു. സ്റ്റേജ്, ട്രസ് സെറ്റപ്പുകൾ, ബ്രാൻഡഡ് ബാക്ക്ഡ്രോപ്പുകൾ, LED സ്ക്രീനുകൾ, ഇരിപ്പിട ക്രമീകരണം, സൗണ്ട്, ലൈറ്റിംഗ് — എല്ലാം നിങ്ങളുടെ സമയക്രമം മാനിക്കുന്ന ഒരു ടീമിന്റെ ഏകോപനത്തിൽ.",
        highlights: [
          "ബ്രാൻഡഡ് സ്റ്റേജുകളും ബാക്ക്ഡ്രോപ്പുകളും",
          "LED വാളുകൾ, പ്രൊജക്ടറുകൾ, സൗണ്ട്",
          "രജിസ്ട്രേഷൻ & സ്വാഗത ഡെസ്കുകൾ",
          "സ്കൂൾ, കോളേജ് വാർഷികാഘോഷങ്ങൾ",
        ],
        includes: [
          "ഇവന്റ് ലേഔട്ട് ആസൂത്രണം",
          "സ്റ്റേജ്, ട്രസ് & ബ്രാൻഡിംഗ്",
          "ഓഡിയോ-വിഷ്വൽ സെറ്റപ്പ്",
          "ഇരിപ്പിടവും രജിസ്ട്രേഷൻ ഏരിയയും",
          "പുഷ്പ സ്വാഗത അലങ്കാരം",
          "സ്ഥലത്ത് ഇവന്റ് ടീം",
        ],
        idealFor: ["കോൺഫറൻസുകൾ", "പ്രൊഡക്റ്റ് ലോഞ്ചുകൾ", "വാർഷികാഘോഷങ്ങൾ", "ഉദ്ഘാടനങ്ങൾ"],
      },
    },
  },
  {
    slug: "stage-lighting-sound",
    facts: { guests: [100, 5000], setupHours: [5, 10], lead: [2, 4, "weeks"], crew: [6, 20] },
    icon: "lightbulb",
    category: "stage",
    image: "1470229722913-7c0e2dbbafd3",
    gallery: [
      "1514525253161-7a46d19cd819",
      "1459749411175-04bf5292ceea",
      "1492684223066-81342ee5ff30",
      "1533174072545-7a4b6ad7a6c3",
    ],
    startingFrom: 20000,
    copy: {
      en: {
        title: "Stage, Lighting & Sound",
        short: "Professional stages, intelligent lighting, LED walls and crystal-clear sound for any scale.",
        description:
          "Great décor deserves great light. Our in-house lighting and sound team designs moving-head light shows, warm fairy-light canopies, uplighting for venues and clear PA systems for speeches, performances and DJ nights.",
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
        idealFor: ["Cultural programmes", "DJ nights", "Temple festivals", "Stage shows"],
      },
      ml: {
        title: "സ്റ്റേജ്, ലൈറ്റിംഗ് & സൗണ്ട്",
        short: "ഏത് വലിപ്പത്തിലുള്ള പരിപാടിക്കും പ്രൊഫഷണൽ സ്റ്റേജുകൾ, ഇന്റലിജന്റ് ലൈറ്റിംഗ്, LED വാളുകൾ, വ്യക്തതയുള്ള സൗണ്ട്.",
        description:
          "മികച്ച അലങ്കാരത്തിന് മികച്ച വെളിച്ചം വേണം. മൂവിംഗ്-ഹെഡ് ലൈറ്റ് ഷോകൾ, ഫെയറി-ലൈറ്റ് മേലാപ്പുകൾ, വേദികൾക്കുള്ള അപ്‌ലൈറ്റിംഗ്, പ്രസംഗങ്ങൾക്കും കലാപരിപാടികൾക്കും ഡിജെ രാവുകൾക്കുമുള്ള വ്യക്തമായ PA സിസ്റ്റങ്ങൾ — എല്ലാം ഞങ്ങളുടെ സ്വന്തം ലൈറ്റിംഗ്, സൗണ്ട് ടീം ഒരുക്കുന്നു.",
        highlights: [
          "മൂവിംഗ്-ഹെഡ് & വാഷ് ലൈറ്റിംഗ്",
          "ഫെയറി-ലൈറ്റ് മേലാപ്പുകളും അപ്‌ലൈറ്റിംഗും",
          "LED വീഡിയോ വാളുകൾ",
          "PA സിസ്റ്റം, ഡിജെ & ലൈവ് ബാൻഡ് പിന്തുണ",
        ],
        includes: [
          "സ്റ്റേജ് നിർമ്മാണം",
          "ലൈറ്റിംഗ് ഡിസൈനും പ്രവർത്തനവും",
          "ടെക്നീഷ്യനോടു കൂടിയ സൗണ്ട് സിസ്റ്റം",
          "LED വാൾ / പ്രൊജക്ടർ",
          "പവർ ബാക്കപ്പ് ഏകോപനം",
          "സെറ്റപ്പും അഴിച്ചുമാറ്റലും",
        ],
        idealFor: ["സാംസ്കാരിക പരിപാടികൾ", "ഡിജെ രാവുകൾ", "ക്ഷേത്രോത്സവങ്ങൾ", "സ്റ്റേജ് ഷോകൾ"],
      },
    },
  },
  {
    slug: "traditional-festival-decor",
    facts: { guests: [20, 1000], setupHours: [2, 6], lead: [1, 3, "weeks"], crew: [3, 12] },
    icon: "lamp",
    category: "traditional",
    image: "1787295779632-0d3689d03b0a",
    gallery: [
      "1789971649652-ae5dfeeaa7b4",
      "1577083753695-e010191bacb5",
      "1635192592106-77a5aacbe1a3",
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
          "Festival lighting",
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
          "ഉത്സവ ലൈറ്റിംഗ്",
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
