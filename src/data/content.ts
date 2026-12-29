import { siteConfig } from "@/config/site";
import type { IconName } from "@/components/ui/icon";
import type { Locale, Localized } from "@/i18n/config";

/**
 * Page content, written in English (`en`) and Malayalam (`ml`).
 * When you change one language, update the other one too.
 */

/**
 * TODO: real reviews from your customers, with their permission.
 * The reviews section stays hidden while this list is empty.
 *
 *   {
 *     quote: { en: "…", ml: "…" },
 *     name: { en: "…", ml: "…" },
 *     event: { en: "Wedding", ml: "വിവാഹം" },
 *     place: { en: "Ottapalam", ml: "ഒറ്റപ്പാലം" },
 *     photo: "/reviews/name.jpg", // optional
 *   },
 */
const testimonialData: { quote: Localized; name: Localized; event: Localized; place: Localized; photo?: string }[] = [];

const faqData: { q: Localized; a: Localized }[] = [
  {
    q: { en: "How early should we book SRN Decorations?", ml: "SRN Decorations എത്ര നേരത്തെ ബുക്ക് ചെയ്യണം?" },
    a: {
      en: "For weddings and large events, we recommend booking 1–3 months in advance, especially during the wedding season (Chingam, Medam and December–January). Smaller events like birthdays can often be arranged within a week — just message us to check availability.",
      ml: "വിവാഹങ്ങൾക്കും വലിയ ഇവന്റുകൾക്കും 1–3 മാസം മുമ്പേ ബുക്ക് ചെയ്യുന്നതാണ് നല്ലത്, പ്രത്യേകിച്ച് കല്യാണ സീസണിൽ (ചിങ്ങം, മേടം, ഡിസംബർ–ജനുവരി). ജന്മദിനം പോലുള്ള ചെറിയ പരിപാടികൾ പലപ്പോഴും ഒരാഴ്ചയ്ക്കുള്ളിൽ ഒരുക്കാം — ലഭ്യത അറിയാൻ ഒരു മെസേജ് അയച്ചാൽ മതി.",
    },
  },
  {
    q: { en: "Which areas do you serve?", ml: "ഏതൊക്കെ സ്ഥലങ്ങളിൽ നിങ്ങൾ സേവനം നൽകുന്നു?" },
    a: {
      en: "We're based in Chittilamchery, between Alathur and Nemmara, and regularly work across Palakkad district — Ottapalam, Shoranur, Chittur, Alathur, Mannarkkad, Pattambi, Nemmara and more — as well as Thrissur, Malappuram and Coimbatore. Destination events elsewhere in Kerala are welcome too.",
      ml: "ആലത്തൂരിനും നെന്മാറയ്ക്കും ഇടയിലുള്ള ചിറ്റിലഞ്ചേരിയിലാണ് ഞങ്ങൾ. ഒറ്റപ്പാലം, ഷൊർണൂർ, ചിറ്റൂർ, ആലത്തൂർ, മണ്ണാർക്കാട്, പട്ടാമ്പി, നെന്മാറ തുടങ്ങി പാലക്കാട് ജില്ലയിലുടനീളവും തൃശ്ശൂർ, മലപ്പുറം, കോയമ്പത്തൂർ എന്നിവിടങ്ങളിലും ഞങ്ങൾ പതിവായി പ്രവർത്തിക്കുന്നു. കേരളത്തിലെ മറ്റിടങ്ങളിലെ ഡെസ്റ്റിനേഷൻ ഇവന്റുകളും സ്വാഗതം.",
    },
  },
  {
    q: { en: "Can you create a custom theme for our event?", ml: "ഞങ്ങളുടെ ഇവന്റിനായി ഒരു കസ്റ്റം തീം ഒരുക്കാമോ?" },
    a: {
      en: "Absolutely. Share your ideas, colours, or even a few Instagram references and we'll design a custom concept with a mood board before anything is built.",
      ml: "തീർച്ചയായും. നിങ്ങളുടെ ആശയങ്ങളോ ഇഷ്ട നിറങ്ങളോ ഏതാനും ഇൻസ്റ്റാഗ്രാം റഫറൻസുകളോ പങ്കുവെക്കൂ — ഒന്നും നിർമ്മിക്കുന്നതിന് മുമ്പ് മൂഡ് ബോർഡോടു കൂടിയ ഒരു കസ്റ്റം ആശയം ഞങ്ങൾ തയ്യാറാക്കും.",
    },
  },
  {
    q: { en: "Do you use fresh flowers?", ml: "നിങ്ങൾ പുതുപ്പൂക്കൾ ഉപയോഗിക്കാറുണ്ടോ?" },
    a: {
      en: "Yes — jasmine, roses, marigold, orchids and seasonal flowers are sourced fresh for every event. We also offer premium artificial florals for longer-lasting or budget-friendly setups.",
      ml: "ഉണ്ട് — മുല്ല, റോസ്, ജമന്തി, ഓർക്കിഡ്, സീസണിലെ പൂക്കൾ എന്നിവ ഓരോ ഇവന്റിനും പുതുമയോടെ ശേഖരിക്കുന്നു. കൂടുതൽ നാൾ നിലനിൽക്കുന്നതോ ബജറ്റിന് ഇണങ്ങുന്നതോ ആയ പ്രീമിയം ആർട്ടിഫിഷ്യൽ പൂക്കളും ലഭ്യമാണ്.",
    },
  },
  {
    q: { en: "Do you provide a site visit before the event?", ml: "ഇവന്റിന് മുമ്പ് വേദി സന്ദർശിക്കാറുണ്ടോ?" },
    a: {
      en: "For weddings, receptions and corporate events we visit the venue to plan layout, power and lighting. For home functions, photos and measurements of the space usually work perfectly.",
      ml: "വിവാഹം, റിസപ്ഷൻ, കോർപ്പറേറ്റ് ഇവന്റുകൾ എന്നിവയ്ക്ക് ലേഔട്ട്, വൈദ്യുതി, ലൈറ്റിംഗ് എന്നിവ പ്ലാൻ ചെയ്യാൻ ഞങ്ങൾ വേദി സന്ദർശിക്കും. വീട്ടിലെ ചടങ്ങുകൾക്ക് സ്ഥലത്തിന്റെ ഫോട്ടോകളും അളവുകളും സാധാരണയായി മതിയാകും.",
    },
  },
  {
    q: { en: "What about catering, photography and makeup?", ml: "കാറ്ററിംഗ്, ഫോട്ടോഗ്രാഫി, മേക്കപ്പ് എന്നിവയോ?" },
    a: {
      en: "Decoration, lighting, sound and event coordination are our core. We regularly work alongside trusted caterers, photographers and makeup artists in Palakkad and can recommend or coordinate with them for you.",
      ml: "ഡെക്കറേഷൻ, ലൈറ്റിംഗ്, സൗണ്ട്, ഇവന്റ് ഏകോപനം എന്നിവയാണ് ഞങ്ങളുടെ പ്രധാന മേഖല. പാലക്കാട്ടെ വിശ്വസ്തരായ കാറ്ററർമാർ, ഫോട്ടോഗ്രാഫർമാർ, മേക്കപ്പ് ആർട്ടിസ്റ്റുകൾ എന്നിവരോടൊപ്പം ഞങ്ങൾ പതിവായി പ്രവർത്തിക്കാറുണ്ട് — അവരെ നിർദ്ദേശിക്കാനോ നിങ്ങൾക്കായി ഏകോപിപ്പിക്കാനോ ഞങ്ങൾക്ക് കഴിയും.",
    },
  },
  {
    q: { en: "How does payment work?", ml: "പണമടയ്ക്കൽ എങ്ങനെയാണ്?" },
    a: {
      en: "Your date is confirmed with an advance payment and the balance is settled before the event. Exact terms are listed clearly in your written quotation — no hidden charges.",
      ml: "ഒരു അഡ്വാൻസ് തുക നൽകുന്നതോടെ നിങ്ങളുടെ തീയതി ഉറപ്പാകും; ബാക്കി തുക ഇവന്റിന് മുമ്പ് നൽകിയാൽ മതി. കൃത്യമായ വ്യവസ്ഥകൾ രേഖാമൂലമുള്ള ക്വട്ടേഷനിൽ വ്യക്തമായി നൽകിയിരിക്കും — മറഞ്ഞിരിക്കുന്ന ചാർജുകളില്ല.",
    },
  },
  {
    q: { en: "Is setup and dismantling included?", ml: "സെറ്റപ്പും അഴിച്ചുമാറ്റലും ഉൾപ്പെടുമോ?" },
    a: {
      en: "Yes. Our crew handles transport, full setup well before the event starts, and complete dismantling and clean-up afterwards.",
      ml: "ഉവ്വ്. ഗതാഗതം, ഇവന്റ് തുടങ്ങുന്നതിന് ഏറെ മുമ്പേയുള്ള പൂർണ്ണ സെറ്റപ്പ്, ശേഷമുള്ള അഴിച്ചുമാറ്റലും വൃത്തിയാക്കലും — എല്ലാം ഞങ്ങളുടെ ടീം നോക്കും.",
    },
  },
];

/**
 * Our own place first, then the towns we serve. `km` is the distance by road from us, and the
 * matching road is drawn from data/map-geometry.json (routed on
 * OpenStreetMap data). `major` towns are labelled on the map at every size.
 */
export type Town = { id: string; name: Localized; at: [lng: number, lat: number]; km: number; major?: boolean };

export const towns: Town[] = [
  { id: "home", name: { en: "SRN Decorations", ml: "SRN Decorations" }, at: [siteConfig.geo.lng, siteConfig.geo.lat], km: 0, major: true },
  { id: "nemmara", name: { en: "Nemmara", ml: "നെന്മാറ" }, at: [76.6014, 10.5939], km: 6 },
  { id: "alathur", name: { en: "Alathur", ml: "ആലത്തൂർ" }, at: [76.5436, 10.6459], km: 8 },
  { id: "vadakkencherry", name: { en: "Vadakkencherry", ml: "വടക്കഞ്ചേരി" }, at: [76.48, 10.592], km: 10 },
  { id: "kollengode", name: { en: "Kollengode", ml: "കൊല്ലങ്കോട്" }, at: [76.6974, 10.6125], km: 18 },
  { id: "chittur", name: { en: "Chittur", ml: "ചിറ്റൂർ" }, at: [76.747, 10.699], km: 32, major: true },
  { id: "kalmandapam", name: { en: "Kalmandapam", ml: "കൽമണ്ഡപം" }, at: [76.668, 10.777], km: 33 },
  { id: "palakkad", name: { en: "Palakkad Town", ml: "പാലക്കാട് ടൗൺ" }, at: [76.6548, 10.7867], km: 34, major: true },
  { id: "olavakkode", name: { en: "Olavakkode", ml: "ഒലവക്കോട്" }, at: [76.639, 10.797], km: 35 },
  { id: "malampuzha", name: { en: "Malampuzha", ml: "മലമ്പുഴ" }, at: [76.684, 10.831], km: 40 },
  { id: "kanjikode", name: { en: "Kanjikode", ml: "കഞ്ചിക്കോട്" }, at: [76.7501, 10.7983], km: 42 },
  { id: "ottapalam", name: { en: "Ottapalam", ml: "ഒറ്റപ്പാലം" }, at: [76.3772, 10.7732], km: 42, major: true },
  { id: "thrissur", name: { en: "Thrissur", ml: "തൃശ്ശൂർ" }, at: [76.2144, 10.5276], km: 42, major: true },
  { id: "shoranur", name: { en: "Shoranur", ml: "ഷൊർണൂർ" }, at: [76.27, 10.762], km: 49 },
  { id: "cherpulassery", name: { en: "Cherpulassery", ml: "ചെർപ്പുളശ്ശേരി" }, at: [76.311, 10.877], km: 58 },
  { id: "pattambi", name: { en: "Pattambi", ml: "പട്ടാമ്പി" }, at: [76.195, 10.806], km: 61, major: true },
  { id: "mannarkkad", name: { en: "Mannarkkad", ml: "മണ്ണാർക്കാട്" }, at: [76.461, 10.992], km: 70, major: true },
  { id: "coimbatore", name: { en: "Coimbatore", ml: "കോയമ്പത്തൂർ" }, at: [76.9558, 11.0168], km: 84, major: true },
  { id: "malappuram", name: { en: "Malappuram", ml: "മലപ്പുറം" }, at: [76.074, 11.051], km: 96, major: true },
];

const processStepData: { title: Localized; text: Localized; icon: IconName }[] = [
  {
    title: { en: "Consultation", ml: "കൂടിയാലോചന" },
    text: {
      en: "Tell us about your event over a call, WhatsApp or a visit. We listen to your ideas, traditions, guest count and budget.",
      ml: "ഫോൺ, വാട്ട്സ്ആപ്പ് അല്ലെങ്കിൽ നേരിട്ടുള്ള സന്ദർശനം വഴി നിങ്ങളുടെ ഇവന്റിനെക്കുറിച്ച് പറയൂ. നിങ്ങളുടെ ആശയങ്ങളും ആചാരങ്ങളും അതിഥികളുടെ എണ്ണവും ബജറ്റും ഞങ്ങൾ ശ്രദ്ധയോടെ കേൾക്കുന്നു.",
    },
    icon: "message",
  },
  {
    title: { en: "Concept & Quote", ml: "ആശയവും ക്വട്ടേഷനും" },
    text: {
      en: "We share a theme concept, mood board and a transparent, itemised quotation — revised until it feels just right.",
      ml: "തീം ആശയവും മൂഡ് ബോർഡും സുതാര്യവും വിശദവുമായ ക്വട്ടേഷനും ഞങ്ങൾ പങ്കുവെക്കുന്നു — നിങ്ങൾക്ക് പൂർണ്ണ തൃപ്തി വരുന്നത് വരെ മാറ്റങ്ങൾ വരുത്താം.",
    },
    icon: "palette",
  },
  {
    title: { en: "Venue Planning", ml: "വേദി ആസൂത്രണം" },
    text: {
      en: "Our team checks the venue for layout, power and lighting, and locks in flowers, materials and crew.",
      ml: "ലേഔട്ട്, വൈദ്യുതി, ലൈറ്റിംഗ് എന്നിവയ്ക്കായി ഞങ്ങളുടെ ടീം വേദി പരിശോധിക്കുന്നു; പൂക്കളും സാമഗ്രികളും ജോലിക്കാരെയും ഉറപ്പാക്കുന്നു.",
    },
    icon: "map",
  },
  {
    title: { en: "Setup Day", ml: "ഒരുക്കത്തിന്റെ ദിനം" },
    text: {
      en: "Our crew builds and styles everything well before guests arrive, with a coordinator on site throughout.",
      ml: "അതിഥികൾ എത്തുന്നതിന് ഏറെ മുമ്പേ ഞങ്ങളുടെ ടീം എല്ലാം ഒരുക്കുന്നു; മുഴുവൻ സമയവും ഒരു കോർഡിനേറ്റർ സ്ഥലത്തുണ്ടാകും.",
    },
    icon: "hammer",
  },
  {
    title: { en: "Celebrate", ml: "ആഘോഷിക്കൂ" },
    text: {
      en: "You enjoy every moment. After the event, we dismantle and clean up — you won't have to lift a finger.",
      ml: "ഓരോ നിമിഷവും നിങ്ങൾ ആസ്വദിക്കൂ. ഇവന്റിന് ശേഷം അഴിച്ചുമാറ്റലും വൃത്തിയാക്കലും ഞങ്ങൾ ചെയ്യും — നിങ്ങൾ ഒന്നും ചെയ്യേണ്ടതില്ല.",
    },
    icon: "sparkles",
  },
];

const highlightData: { title: Localized; text: Localized; icon: IconName }[] = [
  {
    title: { en: "End-to-end management", ml: "തുടക്കം മുതൽ ഒടുക്കം വരെ" },
    text: {
      en: "Décor, lighting, sound and coordination under one roof — one call handles everything.",
      ml: "ഡെക്കറേഷൻ, ലൈറ്റിംഗ്, സൗണ്ട്, ഏകോപനം — എല്ലാം ഒരു കുടക്കീഴിൽ. ഒരൊറ്റ കോളിൽ എല്ലാം ശരിയാകും.",
    },
    icon: "layers",
  },
  {
    title: { en: "Fresh flowers, every time", ml: "എപ്പോഴും പുതുപ്പൂക്കൾ" },
    text: {
      en: "Jasmine, marigold and roses sourced fresh for each event.",
      ml: "ഓരോ ഇവന്റിനും മുല്ല, ജമന്തി, റോസ് എന്നിവ പുതുമയോടെ ശേഖരിക്കുന്നു.",
    },
    icon: "flower",
  },
  {
    title: { en: "Rooted in Kerala tradition", ml: "കേരള പാരമ്പര്യത്തിൽ വേരൂന്നി" },
    text: {
      en: "Nilavilakku, kasavu, kuruthola and pookalam — done with authenticity.",
      ml: "നിലവിളക്ക്, കസവ്, കുരുത്തോല, പൂക്കളം — തനിമ ചോരാതെ.",
    },
    icon: "lamp",
  },
  {
    title: { en: "Transparent pricing", ml: "സുതാര്യമായ നിരക്കുകൾ" },
    text: {
      en: "Itemised quotes with no surprises. Designs that respect your budget.",
      ml: "മറഞ്ഞിരിക്കുന്ന ചാർജുകളില്ലാത്ത വിശദമായ ക്വട്ടേഷൻ. നിങ്ങളുടെ ബജറ്റിനെ മാനിക്കുന്ന ഡിസൈനുകൾ.",
    },
    icon: "receipt",
  },
  {
    title: { en: "Always on time", ml: "എപ്പോഴും കൃത്യസമയത്ത്" },
    text: {
      en: "Setup completed well before the first guest walks in.",
      ml: "ആദ്യ അതിഥി എത്തുന്നതിന് ഏറെ മുമ്പേ എല്ലാം തയ്യാർ.",
    },
    icon: "clock",
  },
];

/** The promise block on the Services page. */
const promiseData: { title: Localized; text: Localized }[] = [
  {
    title: { en: "A free first consultation", ml: "സൗജന്യ ആദ്യ കൺസൾട്ടേഷൻ" },
    text: {
      en: "Ideas, a plan for your venue and honest advice — before you pay anything.",
      ml: "പണം നൽകുന്നതിന് മുമ്പേ ആശയങ്ങളും വേദിക്കായുള്ള ഒരു പ്ലാനും സത്യസന്ധമായ ഉപദേശവും.",
    },
  },
  {
    title: { en: "A written, itemised quote", ml: "രേഖാമൂലമുള്ള വിശദമായ ക്വട്ടേഷൻ" },
    text: {
      en: "Every line priced up front. No surprises on the day.",
      ml: "ഓരോ ഇനത്തിന്റെയും വില മുൻകൂട്ടി. അന്നേ ദിവസം അപ്രതീക്ഷിത ചാർജുകളില്ല.",
    },
  },
  {
    title: { en: "Ready before your guests", ml: "അതിഥികൾക്ക് മുമ്പേ തയ്യാർ" },
    text: {
      en: "Setup finishes well ahead of time, with a coordinator on site.",
      ml: "സമയത്തിന് ഏറെ മുമ്പേ സെറ്റപ്പ് പൂർത്തിയാകും; സ്ഥലത്ത് ഒരു കോർഡിനേറ്ററും ഉണ്ടാകും.",
    },
  },
  {
    title: { en: "We clear up after", ml: "ശേഷമുള്ള വൃത്തിയാക്കലും ഞങ്ങൾ" },
    text: {
      en: "Dismantling and clean-up are always included.",
      ml: "അഴിച്ചുമാറ്റലും വൃത്തിയാക്കലും എപ്പോഴും ഉൾപ്പെടുന്നു.",
    },
  },
];

/** "What we believe" on the About page. */
const valueData: { title: Localized; text: Localized }[] = [
  {
    title: { en: "Craft, not clutter", ml: "അലങ്കോലമല്ല, കരവിരുത്" },
    text: {
      en: "Fewer, better things, placed with intention. Every garland and every light has a reason to be there.",
      ml: "കുറച്ച്, എന്നാൽ മികച്ചവ — ലക്ഷ്യത്തോടെ ഒരുക്കിയവ. ഓരോ മാലയ്ക്കും ഓരോ വെളിച്ചത്തിനും അവിടെയുണ്ടാകാൻ ഒരു കാരണമുണ്ട്.",
    },
  },
  {
    title: { en: "Tradition, respected", ml: "പാരമ്പര്യത്തോട് ആദരവ്" },
    text: {
      en: "Rituals are never props. We learn each family's customs and honour them.",
      ml: "ആചാരങ്ങൾ ഒരിക്കലും വെറും അലങ്കാരമല്ല. ഓരോ കുടുംബത്തിന്റെയും ചിട്ടകൾ മനസ്സിലാക്കി ഞങ്ങൾ അവയെ മാനിക്കുന്നു.",
    },
  },
  {
    title: { en: "Honest from the first call", ml: "ആദ്യ കോൾ മുതൽ സത്യസന്ധത" },
    text: {
      en: "Clear quotes, realistic advice and no hidden extras — ever.",
      ml: "വ്യക്തമായ ക്വട്ടേഷൻ, പ്രായോഗികമായ ഉപദേശം, മറഞ്ഞിരിക്കുന്ന അധിക ചാർജുകൾ ഒരിക്കലുമില്ല.",
    },
  },
  {
    title: { en: "Calm on the day", ml: "അന്നേ ദിവസം ശാന്തത" },
    text: {
      en: "We arrive early, finish early and handle the surprises — so you don't have to.",
      ml: "നേരത്തെയെത്തി, നേരത്തെ പൂർത്തിയാക്കി, അപ്രതീക്ഷിതമായതെല്ലാം ഞങ്ങൾ കൈകാര്യം ചെയ്യും — നിങ്ങൾ വിഷമിക്കേണ്ടതില്ല.",
    },
  },
];

/** TODO: edit to tell the real SRN Decorations story. */
const aboutData: {
  title: Localized;
  highlight: Localized;
  lead: Localized;
  paragraphs: Localized<string[]>;
  /** An extra paragraph for the About page. */
  crew: Localized;
} = {
  lead: {
    en: "We believe the most beautiful celebrations feel effortless — to the family, and to every guest who walks in.",
    ml: "ഏറ്റവും മനോഹരമായ ആഘോഷങ്ങൾ അനായാസമായി തോന്നണം — കുടുംബത്തിനും, കടന്നുവരുന്ന ഓരോ അതിഥിക്കും. അതാണ് ഞങ്ങളുടെ വിശ്വാസം.",
  },
  crew: {
    en: "Behind every event is a small, dedicated crew — designers, florists, electricians and set builders — who plan carefully, arrive early and stay until the last lamp is packed away.",
    ml: "ഓരോ ഇവന്റിനും പിന്നിൽ ഡിസൈനർമാർ, ഫ്ലോറിസ്റ്റുകൾ, ഇലക്ട്രീഷ്യന്മാർ, സെറ്റ് നിർമ്മാതാക്കൾ എന്നിവരടങ്ങുന്ന ചെറുതെങ്കിലും അർപ്പണബോധമുള്ള ഒരു ടീമുണ്ട് — ശ്രദ്ധയോടെ പ്ലാൻ ചെയ്ത്, നേരത്തെയെത്തി, അവസാന വിളക്കും പാക്ക് ചെയ്യുന്നത് വരെ അവർ കൂടെയുണ്ടാകും.",
  },
  title: { en: "Rooted in Palakkad.", ml: "പാലക്കാടിന്റെ മണ്ണിൽ വേരൂന്നി," },
  highlight: { en: "Crafted with heart.", ml: "ഹൃദയപൂർവം ഒരുക്കുന്നു." },
  paragraphs: {
    en: [
      "SRN Decorations works from a simple belief: every celebration, big or small, deserves to look and feel extraordinary. We plan, build and decorate the whole setting, from the first sketch to the last lamp.",
      "Our team brings Kerala traditions like nilavilakku, kasavu, jasmine and pookalam together with modern design, lighting and staging. A Noolukettu at home and a full wedding hall get the same care.",
    ],
    ml: [
      "ചെറുതായാലും വലുതായാലും, ഓരോ ആഘോഷവും മനോഹരമായിരിക്കണം എന്ന ലളിതമായ വിശ്വാസമാണ് SRN Decorations-ന്റെ അടിത്തറ. ആദ്യത്തെ രേഖാചിത്രം മുതൽ അവസാനത്തെ വിളക്ക് വരെ, മുഴുവൻ ഒരുക്കവും ഞങ്ങൾ പ്ലാൻ ചെയ്ത് നിർമ്മിച്ച് അലങ്കരിക്കുന്നു.",
      "നിലവിളക്ക്, കസവ്, മുല്ലപ്പൂ, പൂക്കളം തുടങ്ങിയ കേരളീയ പാരമ്പര്യങ്ങളെ ആധുനിക ഡിസൈനും ലൈറ്റിംഗുമായി ഞങ്ങൾ ഇണക്കിച്ചേർക്കുന്നു. വീട്ടിലെ ഒരു നൂലുകെട്ടിനും വലിയൊരു വിവാഹ ഹാളിനും ഒരേ ശ്രദ്ധ.",
    ],
  },
};

export function getTestimonials(locale: Locale) {
  return testimonialData.map((t) => ({
    quote: t.quote[locale],
    name: t.name[locale],
    event: t.event[locale],
    place: t.place[locale],
    photo: t.photo,
  }));
}

export type Testimonial = ReturnType<typeof getTestimonials>[number];

export function getFaqs(locale: Locale) {
  return faqData.map((f) => ({ q: f.q[locale], a: f.a[locale] }));
}

export type Faq = ReturnType<typeof getFaqs>[number];

export function getServiceAreas(locale: Locale) {
  return towns.slice(1).map((town) => town.name[locale]);
}

export function getProcessSteps(locale: Locale) {
  return processStepData.map((s) => ({ title: s.title[locale], text: s.text[locale], icon: s.icon }));
}

export function getHighlights(locale: Locale) {
  return highlightData.map((h) => ({ title: h.title[locale], text: h.text[locale], icon: h.icon }));
}

export function getAbout(locale: Locale) {
  return {
    title: aboutData.title[locale],
    highlight: aboutData.highlight[locale],
    lead: aboutData.lead[locale],
    paragraphs: aboutData.paragraphs[locale],
    crew: aboutData.crew[locale],
  };
}

export function getPromises(locale: Locale) {
  return promiseData.map((p) => ({ title: p.title[locale], text: p.text[locale] }));
}

export function getValues(locale: Locale) {
  return valueData.map((v) => ({ title: v.title[locale], text: v.text[locale] }));
}
