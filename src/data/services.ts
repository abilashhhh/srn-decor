import type { IconName } from "@/components/ui/icon";
import type { Locale, Localized } from "@/i18n/config";
import type { GalleryCategory } from "@/data/gallery";

type ServiceCopy = {
  title: string;
  /** One short sentence: the service page, search results and shared links. */
  short: string;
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
  ServiceCopy;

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
      "/gallery/ganesha-roses.jpg",
      "/gallery/gold-entrance.jpg",
      "/gallery/kasavu-fan.jpg",
      "/gallery/gold-krishna.jpg",
    ],
    startingFrom: 75000,
    copy: {
      en: {
        title: "Wedding Décor",
        short: "Mandapams, stages and fresh flowers for your big day.",
        includes: ["Mandapam or stage", "Entrance and pathway", "Fresh flowers", "Ceiling and seating"],
        idealFor: ["Hindu weddings", "Christian weddings", "Nikah"],
      },
      ml: {
        title: "കല്യാണ അലങ്കാരം",
        short: "കല്യാണം ഭംഗിയാക്കാൻ മണ്ഡപവും സ്റ്റേജും പൂക്കളും.",
        includes: ["മണ്ഡപം, സ്റ്റേജ്", "കവാടവും നടവഴിയും", "പുതിയ പൂക്കൾ", "മേൽത്തട്ടും കസേരകളും"],
        idealFor: ["ഹിന്ദു കല്യാണം", "ക്രിസ്ത്യൻ കല്യാണം", "നിക്കാഹ്"],
      },
    },
  },
  {
    slug: "engagement-reception",
    facts: { guests: [100, 1500], setupHours: [4, 8], lead: [3, 8, "weeks"], crew: [8, 18] },
    icon: "heart",
    category: "receptions",
    image: "/gallery/rose-stage.jpg",
    gallery: [
      "/gallery/couple-walk.jpg",
      "/gallery/light-tunnel.jpg",
      "/gallery/garden-stage.jpg",
      "/gallery/rose-side.jpg",
      "/gallery/lantern-garden.jpg",
      "/gallery/monogram.jpg",
      "/gallery/fairy-ring.jpg",
      "/gallery/panthal-stage.jpg",
    ],
    startingFrom: 45000,
    copy: {
      en: {
        title: "Engagement & Reception",
        short: "A beautiful stage for the ring exchange and the evening.",
        includes: ["Stage and backdrop", "Couple seating", "Name board", "Photo corner"],
        idealFor: ["Engagements", "Receptions", "Anniversaries"],
      },
      ml: {
        title: "നിശ്ചയവും റിസപ്ഷനും",
        short: "മോതിരം മാറാനും വിരുന്നിനും ഭംഗിയുള്ള വേദി.",
        includes: ["സ്റ്റേജും ബാക്ക്ഡ്രോപ്പും", "ചെക്കനും പെണ്ണിനും ഇരിപ്പിടം", "പേര് ബോർഡ്", "ഫോട്ടോ കോർണർ"],
        idealFor: ["നിശ്ചയം", "റിസപ്ഷൻ", "വിവാഹ വാർഷികം"],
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
      "1771992228898-79342c9c1c39",
      "1744891470538-a80b97c8e116",
    ],
    startingFrom: 30000,
    copy: {
      en: {
        title: "Haldi & Mehendi",
        short: "Marigolds and bright colours, at home or in a hall.",
        includes: ["Marigold garlands", "Colourful drapes", "Bride's seat", "Photo corner"],
        idealFor: ["Haldi", "Mehendi", "Mylanchi Kalyanam"],
      },
      ml: {
        title: "ഹൽദിയും മൈലാഞ്ചിയും",
        short: "ജമന്തിപ്പൂവും നിറങ്ങളും, വീട്ടിലായാലും ഹാളിലായാലും.",
        includes: ["ജമന്തി മാലകൾ", "പല നിറത്തിലുള്ള തുണികൾ", "മണവാട്ടിക്ക് ഇരിപ്പിടം", "ഫോട്ടോ കോർണർ"],
        idealFor: ["ഹൽദി", "മെഹന്ദി", "മൈലാഞ്ചി കല്യാണം"],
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
        short: "Balloons, a backdrop and the cake table, in the theme you like.",
        includes: ["Balloon arch", "Theme backdrop", "Name board", "Cake table"],
        idealFor: ["First birthdays", "Kids' parties", "Shashtipoorthi"],
      },
      ml: {
        title: "പിറന്നാൾ ആഘോഷം",
        short: "ബലൂണും കേക്ക് ടേബിളും, ഇഷ്ടമുള്ള തീമിൽ.",
        includes: ["ബലൂൺ ആർച്ച്", "തീം ബാക്ക്ഡ്രോപ്പ്", "പേര് ബോർഡ്", "കേക്ക് ടേബിൾ"],
        idealFor: ["ഒന്നാം പിറന്നാൾ", "കുട്ടികളുടെ പിറന്നാൾ", "ഷഷ്ടിപൂർത്തി"],
      },
    },
  },
  {
    slug: "baby-shower-naming",
    facts: { guests: [20, 200], setupHours: [2, 4], lead: [1, 2, "weeks"], crew: [3, 6] },
    icon: "baby",
    category: "other",
    image: "/gallery/valakappu.jpg",
    gallery: [
      "/gallery/valakappu.jpg",
      "1768776183122-95c7d3adbf3e",
    ],
    startingFrom: 15000,
    copy: {
      en: {
        title: "Baby Shower & Naming",
        short: "A gentle setting for the mother and the new baby.",
        includes: ["Decorated cradle", "Floral chair", "Name backdrop", "Balloons and flowers"],
        idealFor: ["Valakappu", "Noolukettu", "Naming", "Baby showers"],
      },
      ml: {
        title: "വളകാപ്പും നൂലുകെട്ടും",
        short: "അമ്മയ്ക്കും കുഞ്ഞിനും വേണ്ടി സ്നേഹത്തോടെ ഒരുക്കുന്ന വേദി.",
        includes: ["അലങ്കരിച്ച തൊട്ടിൽ", "പൂക്കൾ വെച്ച കസേര", "പേരെഴുതിയ ബാക്ക്ഡ്രോപ്പ്", "ബലൂണും പൂക്കളും"],
        idealFor: ["വളകാപ്പ്", "നൂലുകെട്ട്", "പേരിടൽ", "ബേബി ഷവർ"],
      },
    },
  },
  {
    slug: "meetings-functions",
    facts: { guests: [50, 2000], setupHours: [6, 12], lead: [2, 6, "weeks"], crew: [8, 30] },
    icon: "briefcase",
    category: "corporate",
    image: "/gallery/inauguration.jpg",
    gallery: [
      "/gallery/panthal-aisle.jpg",
      "/gallery/lantern-garden.jpg",
    ],
    startingFrom: 40000,
    copy: {
      en: {
        title: "Meetings & Functions",
        short: "Stage, seating and a welcome area, ready on time.",
        includes: ["Stage and backdrop", "Guest seating", "Welcome desk", "Flowers"],
        idealFor: ["Meetings", "Inaugurations", "Annual days", "Public functions"],
      },
      ml: {
        title: "മീറ്റിംഗും പരിപാടികളും",
        short: "സ്റ്റേജും കസേരകളും സ്വാഗത ഡെസ്കും സമയത്തിന് റെഡി.",
        includes: ["സ്റ്റേജും ബാക്ക്ഡ്രോപ്പും", "കസേരകൾ", "സ്വാഗത ഡെസ്ക്", "പൂക്കൾ"],
        idealFor: ["മീറ്റിംഗ്", "ഉദ്ഘാടനം", "വാർഷികാഘോഷം", "പൊതുപരിപാടി"],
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
        includes: ["Putting up the panthal", "Cloth ceiling and sides", "Decorated entrance", "Taking it down"],
        idealFor: ["House weddings", "Gruhapravesham", "Temple festivals"],
      },
      ml: {
        title: "പന്തൽ പണി",
        short: "വീട്ടിലോ ഹാളിലോ അമ്പലമുറ്റത്തോ, ഭംഗിയുള്ള ഒരു പന്തൽ.",
        includes: ["പന്തൽ ഇടൽ", "തുണി കൊണ്ടുള്ള മേൽത്തട്ട്", "അലങ്കരിച്ച കവാടം", "കഴിഞ്ഞാൽ അഴിച്ചുമാറ്റൽ"],
        idealFor: ["വീട്ടിലെ കല്യാണം", "ഗൃഹപ്രവേശം", "അമ്പലത്തിലെ ഉത്സവം"],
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
      "1680491026542-a99730a0e235",
      "1760192158969-fba5f503404f",
    ],
    startingFrom: 15000,
    copy: {
      en: {
        title: "Traditional & Festival Décor",
        short: "Pookalam, lamps and garlands, at home or at the temple.",
        includes: ["Pookalam", "Nilavilakku and brass", "Toran and garlands", "Kuruthola and banana leaf"],
        idealFor: ["Onam", "Vishu", "Gruhapravesham", "Temple festivals"],
      },
      ml: {
        title: "ഓണവും ഉത്സവവും",
        short: "പൂക്കളവും വിളക്കും മാലയും, വീട്ടിലും അമ്പലത്തിലും.",
        includes: ["പൂക്കളം", "നിലവിളക്കും ഓട്ടുപാത്രങ്ങളും", "തോരണവും മാലയും", "കുരുത്തോലയും വാഴയിലയും"],
        idealFor: ["ഓണം", "വിഷു", "ഗൃഹപ്രവേശം", "ഉത്സവം"],
      },
    },
  },
];

function localize({ copy, ...data }: ServiceData, locale: Locale): Service {
  return { ...data, ...copy[locale] };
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
