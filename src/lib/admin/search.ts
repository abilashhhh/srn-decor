/*
 * Search that understands English, Malayalam and Malayalam typed in English
 * letters. It needs no internet service: everything is worked out here, so it
 * runs the same in the browser and on the server.
 *
 *   1. Malayalam script is spelled out in English letters (മാങ്ങ → maanga).
 *   2. Both sides are reduced to a rough sound, so maanga = manga = Mangga.
 *   3. A small word list links meanings (mango = മാങ്ങ = മാമ്പഴം).
 *   4. Small spelling mistakes are forgiven.
 */

const consonants: Record<string, string> = {
  ക: "k", ഖ: "kh", ഗ: "g", ഘ: "gh", ങ: "ng", ച: "ch", ഛ: "chh", ജ: "j", ഝ: "jh", ഞ: "nj",
  ട: "t", ഠ: "th", ഡ: "d", ഢ: "dh", ണ: "n", ത: "th", ഥ: "th", ദ: "d", ധ: "dh", ന: "n", ഩ: "n",
  പ: "p", ഫ: "f", ബ: "b", ഭ: "bh", മ: "m", യ: "y", ര: "r", റ: "r", ല: "l", ള: "l", ഴ: "zh", വ: "v",
  ശ: "sh", ഷ: "sh", സ: "s", ഹ: "h", ഺ: "t",
};
const vowels: Record<string, string> = {
  അ: "a", ആ: "aa", ഇ: "i", ഈ: "ee", ഉ: "u", ഊ: "oo", ഋ: "ri", എ: "e", ഏ: "e", ഐ: "ai", ഒ: "o", ഓ: "o", ഔ: "au",
};
const signs: Record<string, string> = {
  "ാ": "aa", "ി": "i", "ീ": "ee", "ു": "u", "ൂ": "oo", "ൃ": "ri", "െ": "e", "േ": "e", "ൈ": "ai", "ൊ": "o", "ോ": "o", "ൌ": "au", "ൗ": "au",
};
const chillus: Record<string, string> = { ൺ: "n", ൻ: "n", ർ: "r", ൽ: "l", ൾ: "l", ൿ: "k", "ം": "m", "ഃ": "" };
const VIRAMA = "്";

/** മാങ്ങ → maanga. Anything that isn't Malayalam passes through. */
export function romanize(text: string) {
  // Older keyboards type chillu letters as consonant + virama + joiner; the joiners carry no sound.
  const chars = [...text.normalize("NFC").replace(/[\u200c\u200d]/g, "")];
  let out = "";
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (consonants[c]) {
      const next = chars[i + 1];
      // A doubled letter (ങ്ങ, ക്ക) is one sound.
      if (next === VIRAMA && chars[i + 2] === c) {
        i += 1;
        continue;
      }
      out += consonants[c];
      if (next === VIRAMA) i++;
      else if (next && signs[next] !== undefined) {
        out += signs[next];
        i++;
      } else out += "a";
    } else if (vowels[c]) out += vowels[c];
    else if (chillus[c] !== undefined) out += chillus[c];
    else if (signs[c]) out += signs[c];
    else if (c !== VIRAMA) out += c;
  }
  return out;
}

const plain = (text: string) =>
  romanize(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** The rough sound of one word, so different spellings of it agree. */
function sound(word: string) {
  return word
    .replace(/zh/g, "z")
    .replace(/ck/g, "k")
    .replace(/x/g, "ks")
    .replace(/ph|f/g, "p")
    .replace(/(ch|c(?=[ei]))/g, "j")
    .replace(/[cq]/g, "k")
    .replace(/([kgtdbjsr])h/g, "$1")
    .replace(/g/g, "k")
    .replace(/d/g, "t")
    .replace(/b/g, "p")
    .replace(/w/g, "v")
    .replace(/ee|ea|ii|y(?=$)/g, "i")
    .replace(/oo|ou|uu/g, "u")
    .replace(/ai|ei|ay|ey/g, "e")
    .replace(/au|ow/g, "o")
    .replace(/(.)\1+/g, "$1")
    .replace(/(?<=..)u$/, "");
}

/** Everyday words of both trades. Each row means one thing; the first word is English. */
const meanings = `
mango manga മാങ്ങ മാമ്പഴം | coconut thenga തേങ്ങ നാളികേരം | banana pazham പഴം vazhappazham വാഴപ്പഴം | rice ari അരി choru ചോറ് | water vellam വെള്ളം
flower poo poov പൂവ് പൂ pookkal പൂക്കൾ | jasmine mulla മുല്ല mullappoo മുല്ലപ്പൂ | marigold chendumalli ചെണ്ടുമല്ലി jamanthi ജമന്തി | rose റോസ് rosappoo റോസാപ്പൂ | lotus thamara താമര | garland mala മാല | leaf ila ഇല
lamp light vilakku വിളക്ക് nilavilakku നിലവിളക്ക് deepam ദീപം ലൈറ്റ് | bulb ബൾബ് | candle mezhukuthiri മെഴുകുതിരി | brass pithala പിത്തള | umbrella kuda കുട | flag kodi കൊടി | bell mani മണി
chair kasera കസേര | table mesha മേശ | bench ബെഞ്ച് | stool സ്റ്റൂൾ | sofa സോഫ | throne simhasanam സിംഹാസനം | carpet paravathani പരവതാനി | mat paya പായ | curtain thirasheela തിരശ്ശീല കർട്ടൻ | cloth fabric thuni തുണി | bed kattil കട്ടിൽ
stage vedi വേദി സ്റ്റേജ് | tent panthal pandal പന്തൽ shamiana ഷാമിയാന | mandap mandapam മണ്ഡപം | arch kamanam കമാനം | gate entrance kavadam കവാടം | balloon ബലൂൺ | wedding marriage kalyanam കല്യാണം vivaham വിവാഹം | birthday pirannal പിറന്നാൾ
plate pathram പാത്രം | vessel uruli ഉരുളി | spoon സ്പൂൺ karandi കരണ്ടി | glass ഗ്ലാസ് | bucket ബക്കറ്റ് | fan ഫാൻ | generator ജനറേറ്റർ | speaker സ്പീക്കർ | wire cable വയർ കേബിൾ | rope kayar കയർ | box petti പെട്ടി
scaffolding സ്കാഫോൾഡിംഗ് | pipe tube kuzhal കുഴൽ പൈപ്പ് | clamp coupler ക്ലാമ്പ് കപ്ലർ | jack ജാക്ക് | prop mutt mutti മുട്ട് | ladder eni ഏണി കോണി | plank board palaka പലക ബോർഡ് | sheet ഷീറ്റ് thakidu തകിട് | wheel chakram ചക്രം വീൽ | frame ഫ്രെയിം | wood maram മരം thadi തടി | bamboo mula മുള | iron irumbu ഇരുമ്പ് | steel സ്റ്റീൽ | nail aani ആണി | bolt ബോൾട്ട് | nut നട്ട് | net vala വല | helmet ഹെൽമെറ്റ് | cement സിമന്റ് | sand manal മണൽ | brick ishtika ഇഷ്ടിക | stone kallu കല്ല് | tool ayudham ആയുധം | span സ്പാൻ | base ബേസ് | joint ജോയിന്റ്
house veedu വീട് | temple ambalam അമ്പലം kshethram ക്ഷേത്രം | church palli പള്ളി | school സ്കൂൾ | hall ഹാൾ | shop kada കട | road വഴി vazhi റോഡ് | big large valiya വലിയ | small cheriya ചെറിയ | red chuvappu ചുവപ്പ് | white vella വെള്ള | black karuppu കറുപ്പ് | green pacha പച്ച | yellow manja മഞ്ഞ | blue neela നീല | gold swarnam സ്വർണ്ണം ഗോൾഡ്
`
  .split(/[|\n]/)
  .map((group) => group.trim().split(/\s+/).filter(Boolean).map((w) => sound(plain(w))))
  .filter((group) => group.length > 1);

const byWord = new Map<string, Set<string>>();
for (const group of meanings) {
  for (const word of group) {
    const linked = byWord.get(word) ?? new Set<string>();
    group.forEach((w) => linked.add(w));
    byWord.set(word, linked);
  }
}

/** Letters apart, counting a swap of neighbours as one. Stops once past `limit`. */
function distance(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    if (Math.min(...row) > limit) return limit + 1;
    before = previous;
    previous = row;
  }
  return previous[b.length];
}

type Word = { text: string; sound: string };
export type SearchIndex = { text: string; words: Word[] };

/** Prepares a record's searchable text (names, other names, phone, place…). */
export function buildIndex(fields: (string | null | undefined)[]): SearchIndex {
  const text = plain(fields.filter(Boolean).join(" "));
  return { text: ` ${text} ${text.replace(/ /g, "")}`, words: text.split(" ").filter(Boolean).map((w) => ({ text: w, sound: sound(w) })) };
}

/** How well one searched word fits: 3 exact, 2 same sound or meaning, 1 near miss, 0 no. */
function wordScore(query: Word, index: SearchIndex) {
  if (index.text.includes(` ${query.text}`)) return 3;
  if (query.text.length >= 2 && index.text.includes(query.text)) return 2.5;
  if (/^\d+$/.test(query.text)) return 0;
  const linked = byWord.get(query.sound);
  let best = 0;
  for (const word of index.words) {
    if (word.sound === query.sound || (query.sound.length >= 3 && word.sound.startsWith(query.sound))) return 2;
    if (linked?.has(word.sound)) return 2;
    const limit = query.sound.length >= 7 ? 2 : query.sound.length >= 4 ? 1 : 0;
    if (limit && !/\d/.test(word.text)) {
      const start = word.sound.slice(0, query.sound.length);
      if (distance(query.sound, word.sound, limit) <= limit || (query.sound.length >= 5 && distance(query.sound, start, 1) <= 1)) best = 1;
    }
  }
  return best;
}

/** 0 when the record doesn't match; higher is better. Every searched word must fit. */
export function score(query: string, index: SearchIndex) {
  const words = plain(query).split(" ").filter(Boolean);
  if (!words.length) return 1;
  let total = 0;
  for (const text of words) {
    const s = wordScore({ text, sound: sound(text) }, index);
    if (!s) return 0;
    total += s;
  }
  return total / words.length;
}

/** The records that match, best first. Near misses only show when nothing fits better. */
export function search<T>(records: T[], query: string, index: (record: T) => SearchIndex): T[] {
  if (!query.trim()) return records;
  const found = records.map((record) => ({ record, points: score(query, index(record)) })).filter((r) => r.points > 0);
  const good = found.filter((r) => r.points >= 2);
  return (good.length ? good : found).sort((a, b) => b.points - a.points).map((r) => r.record);
}
