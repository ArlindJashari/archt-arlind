import { villas, type Feeling } from "@/data/villas";
import { findThemes, type ThemeId } from "./themes";

/**
 * Reading a typed search line: what it asks for in feeling, place, party size, timing and budget. People
 * write the same thing many ways ("4 persons", "me and 3 friends", "2 adults 2 kids", "we are 6", "just me";
 * "2 august", "aug 2-9", "between 2 and 9 august", "02.08", "2026-08-02", "in 2 weeks"; "under 20k",
 * "10-20k", "$20,000", "150 a night"), and with the usual slips ("quite" for "quiet"). English only, for now.
 * Anything not recognised is simply left out. Checked against a corpus of phrasings (see the scratch tests).
 */

export const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Feelings ---------------------------------------------------------------------------------------

// Regex fragments matched from a word start. When several feelings are named, the one written first leads:
// "disappear … with my friends" is disconnect, "celebrate with 8 friends" is celebrate.
const keywordToFeeling: { keywords: string[]; feeling: Feeling }[] = [
  { keywords: ["privacy", "privat(?!e (?:chef|pool|beach|path|dock|jet|cinema|spa|gym|garden|driver|transfers?|boat|terrace|access|island))", "secluded", "romantic", "romance", "(?<!(?:his|her|their)\\s)(?:wife|husband|girl ?friend(?!s)|boy ?friend(?!s))", "(?<!(?:\\d|two|three|four|five|six)\\s*)couple(?!s)", "honeymoon", "anniversary", "heal", "getaway for two", "propos(?:al|e)", "engage(?:ment|d)"], feeling: "privacy" },
  { keywords: ["famil", "kids?\\b", "child", "children", "toddler", "baby", "grandparent"], feeling: "family" },
  { keywords: ["celebrat", "part(?:y|ies)\\b", "gather", "friends", "birthday", "wedding", "bachelor", "hen\\b", "stag\\b", "reunion", "festive"], feeling: "celebrate" },
  { keywords: ["inspir", "creativ", "arts?\\b", "artist", "design", "daydream", "architect", "write", "paint", "magic", "dream(?:y|like)", "enchant", "fairy ?tale", "special", "unique", "unforgettable", "extraordinary", "wow"], feeling: "inspired" },
  { keywords: ["nature", "jungle", "forest", "woods?\\b", "woodland", "outdoor", "breathe", "wander", "mountain", "lake", "hik(?:e|ing)", "wild", "countryside", "adventur"], feeling: "nature" },
  {
    // "quite" is the commonest slip for "quiet"; read it only where an adjective cannot follow ("somewhere quite", "peace and quite").
    keywords: ["disconnect", "disappear", "escape", "silen", "quiet", "quite(?=\\s*(?:$|[,.!?]|with|in|for|and|place|spot|villa|house|getaway))", "peace", "alone", "unwind", "rest\\b", "relax", "detox", "slow", "hide", "tired", "exhausted", "burn(?:t|ed) out", "burnout", "stress", "a break", "breather", "recharge", "recover", "switch off", "off the grid", "off[- ]?grid", "unplug", "vanish", "solitude", "get away from", "away from (?:it all|everything|everyone|the world)", "calm", "tranquil", "serene", "zen\\b", "sleep"],
    feeling: "disconnect",
  },
];

const findFeeling = (q: string) => {
  let best: { feeling: Feeling; at: number } | undefined;
  for (const { keywords, feeling } of keywordToFeeling)
    for (const k of keywords) {
      const at = q.search(new RegExp(`\\b${k}`));
      if (at >= 0 && (!best || at < best.at)) best = { feeling, at };
    }
  return best?.feeling;
};

// Places -----------------------------------------------------------------------------------------

// Countries' other names, regions and resorts, matched from a word start.
const placeAliases: [string, string][] = [
  ["swiss", "Switzerland"], ["switz", "Switzerland"], ["alps", "Switzerland"], ["verbier", "Switzerland"], ["zermatt", "Switzerland"], ["st\\.? moritz", "Switzerland"], ["gstaad", "Switzerland"],
  ["greek", "Greece"], ["mykonos", "Greece"], ["santorini", "Greece"], ["crete", "Greece"], ["paros", "Greece"], ["corfu", "Greece"], ["cyclad", "Greece"],
  ["italian", "Italy"], ["italia", "Italy"], ["tuscan", "Italy"], ["amalfi", "Italy"], ["capri", "Italy"], ["sicil", "Italy"], ["sardinia", "Italy"], ["puglia", "Italy"], ["apulia", "Italy"], ["como", "Italy"], ["garda", "Italy"], ["dolomit", "Italy"], ["lake como", "Italy"],
  ["french", "France"], ["provence", "France"], ["c[oô]te d'?azur", "France"], ["courchevel", "France"], ["val d'?is[eè]re", "France"], ["chamonix", "France"], ["meg[eè]ve", "France"], ["brittany", "France"], ["normand", "France"], ["paris", "France"],
  ["portugu", "Portugal"], ["algarve", "Portugal"], ["comporta", "Portugal"], ["melides", "Portugal"], ["lisbon", "Portugal"], ["douro", "Portugal"], ["madeira", "Portugal"],
  ["spanish", "Spain"], ["espa[nñ]a", "Spain"], ["ibiza", "Spain"], ["mallorca", "Spain"], ["majorca", "Spain"], ["menorca", "Spain"], ["costa brava", "Spain"], ["cadaqu[eé]s", "Spain"], ["marbella", "Spain"],
  ["indonesia", "Indonesia"], ["bali", "Indonesia"], ["ubud", "Indonesia"], ["seminyak", "Indonesia"], ["uluwatu", "Indonesia"],
  ["st\\.? barth", "Caribbean"], ["saint[- ]barth", "Caribbean"], ["st\\.? bart", "Caribbean"], ["caribb", "Caribbean"],
];

export const countries = [...new Set(villas.map((v) => v.country))].sort();

const findCountry = (q: string) => {
  const direct = countries.find((c) => new RegExp(`\\b${c.toLowerCase()}\\b`).test(q));
  if (direct) return direct;
  const alias = placeAliases.find(([a]) => new RegExp(`\\b${a}`).test(q));
  if (alias) return alias[1];
  return villas.find((v) => q.includes(v.location.toLowerCase().replace(/\s*\d+$/, "")))?.country;
};

// Guests -----------------------------------------------------------------------------------------

const numberWords: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, eighteen: 18, twenty: 20, "a dozen": 12, dozen: 12,
};
const N = `(\\d{1,2}|${Object.keys(numberWords).join("|")})`;
const toNumber = (raw: string) => numberWords[raw] ?? Number(raw);

// Words that mean people, in the forms people actually type.
const PEOPLE = "(?:people|persons?|guests?|pax|ppl|adults?|of us|friends|family members|members|colleagues|travell?ers|girls|guys|boys|ladies|women|men|lads|mates|buddies|pals)";
const KIDS = "(?:kids?|children|child|teens?|teenagers?)";
// A number followed by these is a length of stay or a thing, not a party size.
const STAY = "(?!\\s*(?:nights?|days?|weeks?|months?|bedrooms?|rooms?|beds?|baths?|bathrooms?|pools?))";
// Full names, three-letter forms and "sept"; longer forms first so the whole word is taken.
const MONTH_WORDS = [...monthNames.map((m) => m.toLowerCase()), "sept", ...monthNames.map((m) => m.slice(0, 3).toLowerCase())].join("|");
const PARTNER = "(?:wife|wifey|husband|hubby|partner|spouse|girlfriend|boyfriend|gf|bf|fianc[eé]e?|other half|better half|significant other)";

const guestPatterns: { re: RegExp; count: (m: RegExpMatchArray) => number }[] = [
  // "4 adults 2 children", "2 adults and 1 child", "2 adults + 2 kids"
  { re: new RegExp(`\\b${N}\\s*adults?\\s*(?:and|,|&|\\+)?\\s*${N}\\s*${KIDS}`), count: (m) => toNumber(m[1]) + toNumber(m[2]) },
  // "me, my wife and 2 kids", "my husband and I with 3 children": two adults plus the children
  { re: new RegExp(`\\b(?:(?:me|i),?\\s*(?:and\\s+)?my\\s+${PARTNER}|my\\s+${PARTNER}\\s*(?:and|&)\\s*(?:me|i))\\b[^\\d]*?${N}\\s*${KIDS}`), count: (m) => 2 + toNumber(m[1]) },
  // "my wife and our two kids", "with my husband and 3 children": two adults plus the children
  { re: new RegExp(`\\bmy\\s+${PARTNER}\\s*(?:and|&|\\+|with)\\s*(?:our|my|the)?\\s*${N}\\s*${KIDS}`), count: (m) => 2 + toNumber(m[1]) },
  // "family with 2 kids", "couple with 1 child", "parents and 3 kids"
  { re: new RegExp(`\\b(?:family|couple|parents|the two of us)\\s*(?:with|and|\\+|&)\\s*${N}\\s*${KIDS}`), count: (m) => 2 + toNumber(m[1]) },
  // "me and 3 friends", "3 friends and me"
  { re: new RegExp(`\\b(?:me|i)\\s*(?:and|&|\\+)\\s*${N}\\s*${PEOPLE}`), count: (m) => toNumber(m[1]) + 1 },
  { re: new RegExp(`\\b${N}\\s*${PEOPLE}\\s*(?:and|&|\\+)\\s*(?:me|i)\\b`), count: (m) => toNumber(m[1]) + 1 },
  // "with 3 friends": the writer plus them
  { re: new RegExp(`\\bwith\\s+(?:my\\s+)?${N}\\s+(?:friends|colleagues)`), count: (m) => toNumber(m[1]) + 1 },
  // "two couples" -> 4
  { re: new RegExp(`\\b${N}\\s*couples?\\b`), count: (m) => toNumber(m[1]) * 2 },
  // "10-12 people": plan for the larger number
  { re: new RegExp(`\\b${N}\\s*(?:-|–|to|or)\\s*${N}\\s*${PEOPLE}`), count: (m) => Math.max(toNumber(m[1]), toNumber(m[2])) },
  // "4 persons", "8 of us", "6 people", "x4 guests", "4ppl"
  { re: new RegExp(`(?:\\b|x)${N}\\s*(?:of\\s+(?:my|our)\\s+)?${PEOPLE}`), count: (m) => toNumber(m[1]) },
  // "friends 4", "guests: 4", "sleeps 10", "up to 8"
  { re: new RegExp(`\\b(?:${PEOPLE}|sleeps?|sleeping)\\s*[:=]?\\s*${N}\\b${STAY}`), count: (m) => toNumber(m[1]) },
  // "family of 5", "group of 8", "party of 6"
  { re: new RegExp(`\\b(?:team|group|party|family|crew)\\s+of\\s+${N}\\b`), count: (m) => toNumber(m[1]) },
  // "we are 6", "we're 6"
  { re: new RegExp(`\\b(?:we are|we're|there are|there's)\\s+${N}\\b`), count: (m) => toNumber(m[1]) },
  // "for 4", "with 4" on their own (not "for 4 nights", "with 2 pools", "for 4 may")
  // (a linking word may follow, "for 4 in may", but not a noun, "with 2 pools")
  { re: new RegExp(`\\b(?:for|with)\\s+${N}\\b${STAY}(?!\\s*(?:${MONTH_WORDS})\\b)(?!\\s*(?!(?:in|on|at|for|from|during|this|next|and|with|to|by|near|around|over|please)\\b)[a-z])`), count: (m) => toNumber(m[1]) },
];

// Who is named ------------------------------------------------------------------------------------

/**
 * The people a line names, one by one ("my father", "my wife and her parents", "my two sons", "mum and dad",
 * "my best friend", "my gf"), so the party can be counted and its kind told (a couple, a family, friends) even
 * when no number is written. Each relation has the forms people type, slang and the usual slips included.
 */
type Member = "partner" | "friend" | "family" | "child";

// [regex for the word, kind, how many it means on its own: a number, or 0 for "some" (a plural with no count)].
const relations: [string, Member, number][] = [
  // Partners. ("girlfriends", plural, are friends: "a weekend with my girlfriends".)
  ["wife|wifey|husband|hubby|partner|spouse|girl ?friend|boy ?friend|gf|bf|fianc[eé]e?|other half|better half|significant other|lover|my love|sweetheart|babe|bae", "partner", 1],
  // Friends, colleagues.
  ["girl ?friends|boy ?friends", "friend", 0],
  ["best ?friend|bestie|bff|friend|buddy|mate|pal|room ?mate|flat ?mate|house ?mate|class ?mate|team ?mate|colleague|co-?worker|work ?mate|boss|client", "friend", 1],
  ["friends|besties|bffs|buddies|mates|pals|room ?mates|flat ?mates|house ?mates|class ?mates|team ?mates|colleagues|co-?workers|work ?mates|clients|team", "friend", 0],
  // Adults of the family. (Before "sister", "brother": "sister-in-law".)
  ["(?:mother|father|brother|sister|son|daughter)s?-in-law", "family", 1],
  ["in-?laws", "family", 2],
  ["parents|grand ?parents|folks", "family", 2],
  ["mother|mom|mum|mommy|mummy|mama|mamma|momma|mam|father|dad|daddy|papa|pops|step ?(?:mom|mum|mother|dad|father)|grand ?(?:mother|ma|mom|mum|father|pa|dad)|granny|gran|nana|nan|grandad|gramps|brother|bro|sister|sis|sibling|aunt|auntie|aunty|uncle|cousin|nephew|niece|godmother|godfather", "family", 1],
  ["brothers|sisters|siblings|aunts|uncles|cousins|nephews|nieces|relatives|family|the family|grand ?mothers|grand ?fathers", "family", 0],
  // Children.
  ["twins", "child", 2],
  ["son|daughter|kid|kiddo|child|baby|toddler|infant|newborn|little one|grand ?son|grand ?daughter|grand ?kid|grand ?child|teen|teenager|step ?(?:son|daughter)", "child", 1],
  ["sons|daughters|kids|kiddos|children|childs|babies|toddlers|infants|little ones|grand ?sons|grand ?daughters|grand ?kids|grand ?children|teens|teenagers", "child", 0],
];

// Words that may sit between "my" and the relation: "my two little boys", "my best friend", "my older sister".
const ADJ = "(?:(?:best|old|oldest|close|closest|dear|dearest|little|small|young|younger|youngest|older|elder|eldest|big|teenage|grown[- ]up|adult|new|lovely|beautiful|amazing|sweet|elderly|retired|whole|entire|extended|own|two|2)\\s+){0,2}";
// A relation counts only when attached to the writer ("my", "our", "with", "and", "+"), never in a bare description
// ("15 friends birthday", "a group of friends": those are counted by the patterns above, as totals).
const ATTACH = "(?:(?<![a-z])(?:my|our|his|her|their|with|and|plus|me)|[&+,])";
const COUNT = `(?:${N}|a couple of|a few|some|both)`;
const OWNED = /^(?:his|her|their)$/;

interface Party {
  /** Everyone named, the writer included when they are coming; undefined when someone is named without a count. */
  total?: number;
  kinds: Set<Member>;
  /** A partner of the writer's own ("my wife"), not someone else's ("her husband"). */
  ownPartner: boolean;
}

export const readParty = (q: string): Party | undefined => {
  const kinds = new Set<Member>();
  let ownPartner = false;
  let total = 0;
  let unknown = false;
  const seen = new Set<string>();
  // Longest forms first in each alternation are already in order; one pass per relation, earliest kinds kept.
  const taken: [number, number][] = [];
  for (const [words, kind, alone] of relations) {
    const re = new RegExp(`(?<owner>${ATTACH})\\s+(?:(?<count>${COUNT})\\s+)?(?:of\\s+(?:my|our)\\s+)?${ADJ}(?:my\\s+|our\\s+)?\\b(?<word>${words})\\b(?!'s|-in-law| ?friends?\\b)`, "g");
    for (const m of q.matchAll(re)) {
      const { owner, count: counted, word: raw } = m.groups as { owner: string; count?: string; word: string };
      const start = m.index! + m[0].length - raw.length;
      const end = m.index! + m[0].length;
      // ", 10 friends" after a comma is the party's size, as written ("30th birthday, 10 friends"): counted above.
      if (owner === "," && counted) continue;
      // A word already read as part of a longer one ("best friend" before "friend", "sister-in-law" before "sister").
      if (taken.some(([a, b]) => start < b && end > a)) continue;
      taken.push([start, end]);
      const word = raw.replace(/\s+/g, " ");
      let n: number | undefined;
      if (counted) n = /couple/.test(counted) ? 2 : /both/.test(counted) ? 2 : /few|some/.test(counted) ? undefined : toNumber(counted);
      else n = alone || undefined;
      // The same person named twice ("my wife … my wife's birthday") counts once.
      const key = `${kind}:${word}`;
      if (!counted && alone === 1 && seen.has(key)) continue;
      seen.add(key);
      if (kind === "partner" && OWNED.test(owner)) kinds.add("family"); // someone else's partner: one more adult
      else kinds.add(kind);
      if (kind === "partner" && !OWNED.test(owner)) ownPartner = true;
      if (n === undefined) unknown = true;
      else total += n;
    }
  }
  // "Another couple", "two couples": friends.
  if (/\b(?:another|other|two|three|2|3) couples?\b/.test(q)) kinds.add("friend");
  if (!kinds.size) return undefined;
  // "Someone else's" partner was recorded as family above only when a family member is named; otherwise friends.
  // The writer comes too, unless the line is a gift ("a villa for my parents") with no "with", "we" or "us".
  const gift = /\bfor (?:my|our)\b/.test(q) && !/\b(?:with|we|us|me|together|join)\b/.test(q);
  return { total: unknown ? undefined : total + (gift ? 0 : 1), kinds, ownPartner };
};

const findGuests = (q: string) => {
  const party = readParty(q);
  for (const { re, count } of guestPatterns) {
    const m = q.match(re);
    if (!m) continue;
    const n = count(m);
    // A number written and the people named can each tell part of it ("my wife and 2 friends"): the larger holds.
    if (n >= 1 && n <= 40) return party?.total ? Math.max(n, party.total) : n;
  }
  if (party) return party.total;
  if (/\b(just me|solo|by myself|on my own|for one|travelling alone|traveling alone)\b/.test(q)) return 1;
  if (new RegExp(`\\b(couple|honeymoon|the two of us|just us two|us two|my ${PARTNER}( and (me|i))?|(me|i) and my ${PARTNER})\\b`).test(q)) return 2;
  return undefined;
};

// When -------------------------------------------------------------------------------------------

export interface When {
  /** 1-12: the month the stay starts in (it decides the season). */
  month: number;
  day?: number;
  /** Last day of a range ("2-9 August", "30 August to 5 Sep"), and its month when it runs into the next. */
  until?: number;
  untilMonth?: number;
}

const monthIndex = (word: string) => monthNames.findIndex((m) => m.toLowerCase().startsWith(word.slice(0, 3))) + 1 || undefined;
const MONTH = `(${MONTH_WORDS})\\.?`;
const ORD = "(?:st|nd|rd|th)?";
const RANGE = "(?:-|–|—|to|until|till|and|through|thru)";
const daysIn = (month: number) => new Date(2027, month, 0).getDate();

/** Nights in a dated range, when the line gives one. */
export const nightsOf = (w: When) => {
  if (!w.day || !w.until) return undefined;
  const nights = w.untilMonth && w.untilMonth !== w.month ? daysIn(w.month) - w.day + w.until : w.until - w.day;
  return nights > 0 && nights < 60 ? nights : undefined;
};

const seasonWords: [RegExp, When][] = [
  [/\bchristmas|\bxmas\b/, { month: 12, day: 24 }],
  [/\bnew year/, { month: 12, day: 31 }],
  [/\beaster\b/, { month: 4 }],
  [/\bspring\b/, { month: 4 }],
  [/\bsummer\b/, { month: 7 }],
  [/\b(autumn|fall)\b/, { month: 10 }],
  [/\bwinter\b|\bski season\b/, { month: 1 }],
];

const monthAfter = (now: Date, days: number) => new Date(now.getTime() + days * 86400000).getMonth() + 1;

/** When a typed line says the stay is, if it says. "Now" is passed in so relative words ("next month") resolve. */
export const readWhen = (line: string, now = new Date()): When | undefined => {
  const q = line.toLowerCase();
  let m: RegExpMatchArray | null;
  const d = (raw: string) => Number(raw);
  // "2026-08-02"
  if ((m = q.match(/\b20\d{2}-(\d{1,2})-(\d{1,2})\b/)) && d(m[1]) >= 1 && d(m[1]) <= 12) return { month: d(m[1]), day: d(m[2]) };
  // Across two months: "30 august to 5 sep", "30th aug - 5th sept", "from 28 july until 3 august"
  if ((m = q.match(new RegExp(`\\b(?:from\\s+|between\\s+)?(\\d{1,2})${ORD}\\s*(?:of\\s+)?${MONTH}\\s*${RANGE}\\s*(\\d{1,2})${ORD}\\s*(?:of\\s+)?${MONTH}`))))
    return { month: monthIndex(m[2])!, day: d(m[1]), until: d(m[3]), untilMonth: monthIndex(m[4]) };
  // ... or month first: "aug 30 - sep 5"
  if ((m = q.match(new RegExp(`\\b${MONTH}\\s+(\\d{1,2})${ORD}\\s*${RANGE}\\s*${MONTH}\\s+(\\d{1,2})${ORD}\\b`))))
    return { month: monthIndex(m[1])!, day: d(m[2]), until: d(m[4]), untilMonth: monthIndex(m[3]) };
  // "30.08 - 05.09", "30/8 to 5/9"
  if ((m = q.match(/\b(\d{1,2})[./](\d{1,2})\s*(?:-|–|to|until)\s*(\d{1,2})[./](\d{1,2})\b/)) && d(m[2]) <= 12 && d(m[4]) <= 12 && d(m[2]) >= 1)
    return { month: d(m[2]), day: d(m[1]), until: d(m[3]), untilMonth: d(m[4]) };
  // "2-9 august", "between 2 and 9 august", "2nd-9th aug"
  if ((m = q.match(new RegExp(`\\b(?:from\\s+|between\\s+)?(\\d{1,2})${ORD}\\s*${RANGE}\\s*(\\d{1,2})${ORD}\\s*(?:of\\s+)?${MONTH}`))))
    return { month: monthIndex(m[3])!, day: d(m[1]), until: d(m[2]) };
  // "aug 2-9", "august 2 to 9"
  if ((m = q.match(new RegExp(`\\b${MONTH}\\s+(\\d{1,2})${ORD}\\s*${RANGE}\\s*(\\d{1,2})${ORD}\\b`)))) return { month: monthIndex(m[1])!, day: d(m[2]), until: d(m[3]) };
  // "2 august", "2nd of aug"
  if ((m = q.match(new RegExp(`\\b(\\d{1,2})${ORD}\\s*(?:of\\s+)?${MONTH}\\b`)))) return { month: monthIndex(m[2])!, day: d(m[1]) };
  // "august 2", "aug 2nd" (not "aug 2026")
  if ((m = q.match(new RegExp(`\\b${MONTH}\\s+(\\d{1,2})${ORD}\\b${STAY}`)))) return { month: monthIndex(m[1])!, day: d(m[2]) };
  // "02.08", "2/8", "2/8/2027", day first as written in Europe; never an amount ("4.5k", "€20.000", "1500/night")
  if (
    (m = q.match(/(?<![€$£\d.,])\b(\d{1,2})[./](\d{1,2})(?:[./]\d{2,4})?\b(?!\d|[.,]\d|\s*k\b|\s*(?:€|\$|£|eur|usd))/)) &&
    d(m[2]) >= 1 && d(m[2]) <= 12 && d(m[1]) >= 1 && d(m[1]) <= 31
  )
    return { month: d(m[2]), day: d(m[1]) };
  // "in may" (May is also an ordinary word), any other month on its own ("mid august", "end of july", "aug 2026")
  if (/\b(in|this|next|early|late|mid|end of|start of|beginning of|first week of|during|for|over)\s+may\b/.test(q)) return { month: 5 };
  if ((m = q.match(new RegExp(`\\b${MONTH}\\b`))) && m[1] !== "may") return { month: monthIndex(m[1])! };
  // Relative
  if (/\btomorrow\b/.test(q)) return { month: monthAfter(now, 1) };
  if (/\btonight\b|\btoday\b|\bthis week(end)?\b|\bthis month\b/.test(q)) return { month: now.getMonth() + 1 };
  if (/\bnext week(end)?\b/.test(q)) return { month: monthAfter(now, 7) };
  if ((m = q.match(new RegExp(`\\bin\\s+${N}\\s+(days?|weeks?|months?)\\b`)) ?? q.match(/\bin\s+(a)\s+(week|month)\b/))) {
    const count = m[1] === "a" ? 1 : toNumber(m[1]);
    const unit = m[2].startsWith("day") ? 1 : m[2].startsWith("week") ? 7 : 30;
    return { month: monthAfter(now, count * unit) };
  }
  if (/\bnext month\b/.test(q)) return { month: ((now.getMonth() + 1) % 12) + 1 };
  return seasonWords.find(([re]) => re.test(q))?.[1];
};

// Budget -----------------------------------------------------------------------------------------

export interface Budget {
  /** Most per week (€), the unit villas are priced in. Absent when the line asks for value without a figure. */
  weekly?: number;
  /** How the guest put it, for showing back: "$150 / night", "€20k / week", "Most accessible". */
  label: string;
  /** "Cheap", "affordable", "good value": lead with the most accessible houses rather than filter. */
  accessible?: boolean;
}

// An amount is never a head count ("under 5 guests") or a date ("2-9 august").
// (never cut mid-number: "1 to 15 july" is not the range "1 to 1")
const NUM = "(\\d+(?:[.,\\s]\\d{3})*(?:[.,]\\d+)?)(?!\\d)";
const K = "(k\\b|thousand)?";
const NOT_AFTER = `(?!\\s*(?:${PEOPLE}|${KIDS}|${MONTH_WORDS}|nights?\\b|days?\\b|weeks?\\b|bedrooms?|rooms?|pools?|beds?\\b|bathrooms?))`;
const CUR = "(?:€|\\$|£|eur\\b|euros?\\b|usd\\b|dollars?\\b|bucks\\b|gbp\\b|pounds?\\b|chf\\b)";
const BUDGET_WORD =
  "(?:under|below|less than|lower than|no more than|not more than|max(?:imum)?\\.?|up to|upto|around|about|approx(?:imately)?\\.?|roughly|budget(?:\\s+(?:of|is|around|max|up to))?|spend(?:ing)?|pay(?:ing)?|have|got|afford|can do|willing to (?:spend|pay)|price(?:\\s+(?:of|is|around|up to))?|cost(?:s|ing)?|<=?|≤|~)";
const PER_NIGHT = /(?:per|a|each|\/)\s*night|nightly|\bpn\b|\/\s*n\b/;
const PER_WEEK = /(?:per|a|each|\/)\s*week\b|weekly|\bpw\b/;
const PER_MONTH = /(?:per|a|\/)\s*month|monthly/;
const PER_PERSON = /(?:per|a|each|\/)\s*(?:person|head|guest|pax)|\bpp\b|\bpppn\b|each\b(?! night)/;
const TOTAL = /\b(?:in total|total|altogether|all in|for the (?:whole|entire) (?:stay|trip|week|holiday))\b/;
const ACCESSIBLE = /\b(cheap(?:er|est)?|affordable|inexpensive|budget[- ]friendly|good value|value for money|not (?:too )?expensive|low budget|tight budget|on a budget|economical)\b/;
const NO_LIMIT = /\b(no budget|no limit|any budget|money (?:is )?no object|unlimited|price (?:is )?no object|whatever it costs)\b/;

const parseAmount = (raw: string, thousands?: string) => {
  // "20.000", "20,000" and "20 000" are thousands, as are "20,000.00"; "12.5" or "1,5" with a "k" is a decimal.
  const clean = raw.replace(/[.,]00$/, "");
  const grouped = /^\d{1,3}([.,\s]\d{3})+$/.test(clean);
  const value = grouped ? Number(clean.replace(/[.,\s]/g, "")) : Number(clean.replace(",", "."));
  return thousands ? value * 1000 : value;
};

const symbolOf = (q: string) => (/\$|usd|dollar|bucks/.test(q) ? "$" : /£|gbp|pound/.test(q) ? "£" : /chf/.test(q) ? "CHF " : "€");
const compact = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k`.replace(".0k", "k") : n.toLocaleString());

/**
 * The most the line wants to spend, as a weekly figure. Currencies are taken at par with the euro (a guide,
 * not a quote). A figure is nightly when it says so or is too small to be a week; "per person" is multiplied
 * by the party; "total" over dated nights is spread to a week.
 */
// Amounts written in words ("eighty euros a night", "two hundred", "five thousand") become digits first.
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const UNITS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, a: 1 };
const amountWords = (q: string) =>
  q
    .replace(new RegExp(`\\b(${Object.keys(UNITS).join("|")})\\s+(hundred|thousand)\\b`, "g"), (_, u, scale) => String(UNITS[u] * (scale === "hundred" ? 100 : 1000)))
    .replace(new RegExp(`\\b(${Object.keys(TENS).join("|")})(?:[- ](${Object.keys(UNITS).filter((u) => u !== "a" && u !== "ten").join("|")}))?\\b`, "g"), (_, t, u) => String(TENS[t] + (u ? UNITS[u] : 0)));

/** How long the stay is when the line says so in words ("for 2 weeks", "10 nights", "a fortnight", "a weekend"). */
export const stayLength = (line: string): number | undefined => {
  const q = line.toLowerCase();
  if (/\bfortnight\b/.test(q)) return 14;
  if (/\bweekend\b/.test(q)) return 2;
  const m = q.match(new RegExp(`\\b(?<count>a|one|${N})\\s+(?<unit>nights?|days?|weeks?)\\b`));
  if (!m?.groups) return undefined;
  const { count: raw, unit } = m.groups;
  const count = raw === "a" || raw === "one" ? 1 : toNumber(raw);
  const nights = unit.startsWith("week") ? count * 7 : unit.startsWith("day") ? Math.max(count - 1, 1) : count;
  return nights > 0 && nights < 90 ? nights : undefined;
};

export const readBudget = (line: string, context: { guests?: number; nights?: number } = {}): Budget | undefined => {
  const q = amountWords(line.toLowerCase().replace(/:/g, " "));
  if (NO_LIMIT.test(q)) return undefined;
  const moneyContext = new RegExp(`${CUR}|\\b${BUDGET_WORD}|\\dk\\b`).test(q);
  let amount: number | undefined;

  // A range ("10-20k", "€10k–€20k", "between 10 and 20k", "150-200 per night"): the upper end, with a shared "k".
  const range = q.match(new RegExp(`(?:between\\s+)?${CUR}?\\s*${NUM}\\s*${K}\\s*${CUR}?\\s*(?:-|–|to|and)\\s*${CUR}?\\s*${NUM}\\s*${K}${NOT_AFTER}`));
  if (range && (moneyContext || PER_NIGHT.test(q))) amount = parseAmount(range[3], range[4] ?? range[2]);

  if (amount === undefined) {
    const m =
      q.match(new RegExp(`(?:\\b|(?=[<≤~]))${BUDGET_WORD}\\s*${CUR}?\\s*${NUM}\\s*${K}${NOT_AFTER}`)) ??
      q.match(new RegExp(`${CUR}\\s*${NUM}\\s*${K}${NOT_AFTER}`)) ??
      q.match(new RegExp(`\\b${NUM}\\s*${K}\\s*(?:${CUR}|budget|max\\b|or less|tops\\b|per night|a night|/\\s*night|nightly|pn\\b|per week|a week|/\\s*week|weekly|per person|pp\\b|total\\b)`)) ??
      // A bare "4.5k", "20k" or "20 thousand" is money.
      q.match(/\b(\d+(?:[.,]\d+)?)\s*(k|thousand|grand)\b/) ??
      // So is a figure of hundreds or thousands standing on its own ("a weekend for 3000", "italy 8000"), never a
      // year ("summer 2027"), a date, a size or a head count.
      q.match(new RegExp(`(?<![\\d.,/-])\\b(?!20[2-3]\\d\\b)(\\d{3,6}|\\d{1,3}(?:[.,]\\d{3})+)\\b(?![.,/-]\\d)(?!\\s*(?:m2|sqm|m²|km|m\\b|meters|metres|ft))${NOT_AFTER}`));
    if (m) amount = parseAmount(m[1], m[2]);
  }

  if (!amount || amount < 20) return ACCESSIBLE.test(q) ? { label: "Most accessible", accessible: true } : undefined;
  const sym = symbolOf(q);
  const perPerson = PER_PERSON.test(q);
  const party = perPerson ? Math.max(context.guests ?? 2, 1) : 1;
  const perHead = perPerson ? " pp" : "";

  if (PER_MONTH.test(q)) return { weekly: Math.round((amount * party) / 4.35), label: `${sym}${compact(amount)}${perHead} / month` };
  // A sum for a stay the line gives the length of ("20k for 2 weeks", "8000 for 10 nights") is for all of it.
  const length = stayLength(q);
  if (!TOTAL.test(q) && !PER_WEEK.test(q) && !PER_NIGHT.test(q) && length && length !== 7 && amount >= 1000)
    return { weekly: Math.round(((amount * party) / length) * 7), label: `${sym}${compact(amount)}${perHead} for ${length % 7 === 0 ? `${length / 7} weeks` : `${length} nights`}` };
  if (TOTAL.test(q) && context.nights) return { weekly: Math.round(((amount * party) / context.nights) * 7), label: `${sym}${compact(amount)}${perHead} total` };
  // A small figure is nightly, whether said ("150 a night") or not ("150 budget"); villas are priced by the week.
  const nightly = PER_NIGHT.test(q) || (!PER_WEEK.test(q) && !TOTAL.test(q) && amount < 1000);
  if (nightly) return { weekly: Math.round(amount * party * 7), label: `${sym}${compact(amount)}${perHead} / night` };
  return { weekly: Math.round(amount * party), label: `${sym}${compact(amount)}${perHead} ${TOTAL.test(q) ? "total" : "/ week"}` };
};

// Together ---------------------------------------------------------------------------------------

export interface Intent {
  feeling?: Feeling;
  country?: string;
  guests?: number;
  when?: When;
  budget?: Budget;
  /** Setting, house and days: "sea", "pool", "modern", "ski"... */
  themes: ThemeId[];
  /** "The most exclusive", "the best you have": the finest first. */
  sort?: "premium";
  /** "Surprise me", "what do you have": the whole collection, best first. */
  browse?: boolean;
  /** What the line rules out: "not Italy", "no ski", "without a pool", "not in August", "no kids". */
  avoid: Avoid;
  /** Who is coming, as a kind of trip: "with my wife" is a couple, "just me" alone. */
  company?: Company;
}

export type Company = "alone" | "couple" | "friends" | "family";

// Words first ("my wife", "the kids", "with friends"); a bare party of one or two says it too.
const readCompany = (q: string, guests?: number): Company | undefined => {
  // The people named say it best: a child or a parent is a family, a friend is friends, only a partner a couple.
  const party = readParty(q);
  if (party) {
    const { kinds } = party;
    if (kinds.has("child") || (kinds.has("family") && !kinds.has("friend"))) return "family";
    if (kinds.has("friend")) return "friends";
    if (party.ownPartner) return "couple";
  }
  if (new RegExp(`\\b(?:famil\\w*|${KIDS}|toddlers?|bab(?:y|ies)|grand(?:parents|kids|children)|parents)\\b`).test(q)) return "family";
  if (!/\bcouples\b/.test(q) && new RegExp(`\\b(?:${PARTNER}|couple|honeymoon|anniversary|romantic|romance|the two of us|us two|for two(?! (?:weeks?|nights?|days?|months?)))\\b`).test(q)) return "couple";
  if (/\b(?:alone|solo|just me|by myself|on my own|for one|me time)\b/.test(q)) return "alone";
  if (/\b(?:friends|mates|buddies|pals|girls|guys|lads|crew|group|gang|bachelor(?:ette)?|hen|stag|colleagues|team|couples)\b/.test(q)) return "friends";
  return guests === 1 ? "alone" : guests === 2 ? "couple" : undefined;
};

export interface Avoid {
  countries: string[];
  themes: ThemeId[];
  months: number[];
  /** "No kids", "adults only": houses made for families come last. */
  adultsOnly?: boolean;
}

// Slips -------------------------------------------------------------------------------------------

// The misspellings people make most in these words, put right before anything is read.
const slips: [RegExp, string][] = [
  [/\b(to|the|by|near|on|at)\s+(?:the\s+)?see\b/g, "$1 the sea"],
  [/\bsee ?side\b/g, "seaside"],
  [/\b(?:beatch|beech|beache)\b/g, "beach"],
  [/\b(?:pul|pol|poool)\b/g, "pool"],
  [/\b(?:vila|vilas|villla)\b/g, "villa"],
  [/\b(?:itali|italya)\b/g, "italy"],
  [/\b(?:greec|grece)\b/g, "greece"],
  [/\b(?:portugual|portgal)\b/g, "portugal"],
  [/\b(?:swizerland|switzerlan|swizterland)\b/g, "switzerland"],
  [/\balpes\b/g, "alps"],
  [/\b(?:montains?|moutains?|mountians?)\b/g, "mountains"],
  [/\b(?:famly|familly|famliy)\b/g, "family"],
  [/\bdis+a+p+[aeiour]*r(?:ed|ing|s)?\b/g, "disappear"],
  // A stray digit stuck to a word ("near the sea2") is not part of it.
  [/\b([a-z]{3,})(\d+)\b/g, "$1 $2"],
  [/\b(?:somwhere|somewere|somewher)\b/g, "somewhere"],
  [/\b(?:frends?|freinds?|firends?|frineds?|frinds?)\b/g, (m: string) => (m.endsWith("s") ? "friends" : "friend")] as unknown as [RegExp, string],
  [/\b(?:disconect|diconnect|disconet|disconnet|disconnnect|dissconnect)/g, "disconnect"],
  [/\b(?:celabrat|celebret|selebrat|celbrat|celebrat)/g, "celebrat"],
  [/\b(?:relaxe|relex|rilax|relaks)(?=\w*)/g, "relax"],
  [/\b(?:escpae|excape|escap)\b/g, "escape"],
  [/\b(?:fahter|fater|fathr|fathe)\b/g, "father"],
  [/\b(?:mohter|mther|mothr|mather|mothe)\b/g, "mother"],
  [/\b(?:daugther|doughter|daugter|dauther|daughte)(s?)\b/g, "daughter$1"],
  [/\b(?:husbend|huband|husbnd|hasband|husban)\b/g, "husband"],
  [/\b(?:wfie|wief|wiife)\b/g, "wife"],
  [/\b(?:girlfreind|girlfrend|grilfriend|girlfirend)(s?)\b/g, "girlfriend$1"],
  [/\b(?:boyfreind|boyfrend|boyfirend)(s?)\b/g, "boyfriend$1"],
  [/\b(?:childern|childen|chidren|childrens|chlidren)\b/g, "children"],
  [/\b(?:brohter|borther|brothr)(s?)\b/g, "brother$1"],
  [/\b(?:sistr|sistar)(s?)\b/g, "sister$1"],
  [/\b(?:parnts|parrents|perents|parens)\b/g, "parents"],
  [/\b(?:colegue|collegue|colleage|coleague|collegues|colegues|colleages)\b/g, (m: string) => (m.endsWith("s") ? "colleagues" : "colleague")] as unknown as [RegExp, string],
  [/\b(?:granma|grandmom)\b/g, "grandma"],
  [/\b(?:famili|famiy|fmaily|faimly)\b/g, "family"],
  [/\b(?:romantik|romantc)\b/g, "romantic"],
  [/\b(?:chalets?)\b/g, (m) => m] as unknown as [RegExp, string],
  [/\b(?:wanna|want to)\b/g, "want to"],
  [/\btoo the\b/g, "to the"],
];
const correct = (q: string) => slips.reduce((text, [re, to]) => text.replace(re, to), q);

const PREMIUM = /\b(most (?:exclusive|expensive|luxurious|beautiful|spectacular)|the best(?: you have)?|finest|ultimate|top[- ]end|high[- ]end|the very best|no expense spared|luxur(?:y|ious)|no budget|no limit|any budget|money (?:is )?no object|price (?:is )?no object|unlimited budget|whatever it costs|sky'?s the limit)\b/;
const BROWSE = /\b(surprise me|inspire me|show me (?:everything|all|what you have)|anything|whatever|any villa|all (?:the )?villas|what (?:do )?you have|what have you got|options|anywhere|wherever|any ?time|open to (?:anything|ideas)|just looking|browsing|look(?:ing)? around|ideas|inspiration|recommend\w*|suggest\w*|help(?: me)?|^villas?$|^\?+$)\b/;

// Negations ---------------------------------------------------------------------------------------

/**
 * What the line rules out is removed before reading what it asks for: "no kids" is not a family trip,
 * "not in August" is no month, "without a pool" asks for no pool. One word is taken after the negation
 * (past fillers like "too", "a", "the"), so "not far from the beach" still asks for the beach.
 */
const NEGATION =
  /\b(?:no|not|without|avoid(?:ing)?|except|never|don'?t (?:want|need|like)|do not (?:want|need)|no need for|rather than|instead of|anything but|hate|dislike|nothing)\s+(?:(?:too|a|an|the|any|very|so|in|at|near|with|much|of|for|being|by|on|close|to|next|into|going)\s+)*[\w'-]+(?:\s+(?:or|and|nor)\s+[\w'-]+)?/g;
const withoutNegations = (q: string) => q.replace(NEGATION, " ");

// "No pool needed", "don't need a chef": indifference, not a refusal.
const INDIFFERENT = /^(?:don'?t need|do not need|no need for)\b|\b(?:needed|necessary|required|essential|a must)\s*$/;
const ADULTS = /\b(?:no (?:kids|children|child|babies|families)|without (?:kids|children)|adults? only|child[- ]free|kid[- ]free|grown[- ]ups? only)\b/;

/** What each negation in the line rules out, read with the same readers as what is wanted. */
const readAvoid = (q: string): Avoid => {
  const avoid: Avoid = { countries: [], themes: [], months: [], adultsOnly: ADULTS.test(q) || undefined };
  for (const [phrase] of q.matchAll(NEGATION)) {
    // Read a little past the matched words ("no pool needed") to tell refusal from indifference.
    const after = q.slice(q.indexOf(phrase) + phrase.length).split(/[,.;!?]/)[0];
    if (INDIFFERENT.test(phrase) || INDIFFERENT.test(`${phrase}${after}`.trim())) continue;
    const country = findCountry(phrase.replace(/^\S+\s+/, ""));
    if (country) avoid.countries.push(country);
    for (const t of findThemes(phrase)) if (t !== "kids") avoid.themes.push(t);
    const month = phrase.match(new RegExp(`\\b${MONTH}\\b`));
    if (month && month[1] !== "may") avoid.months.push(monthIndex(month[1])!);
  }
  return avoid;
};

/** What a typed line asks for. Empty when nothing is recognised. */
export const readIntent = (line: string, now = new Date()): Intent => {
  const q = correct(line.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " "));
  // Budgets keep their own negations ("no more than 20k", "no budget"); the rest reads only what is wanted.
  const wanted = withoutNegations(q);
  const guests = findGuests(q);
  const when = readWhen(wanted, now);
  return {
    feeling: findFeeling(wanted),
    country: findCountry(wanted),
    guests,
    when,
    budget: readBudget(q, { guests, nights: when && nightsOf(when) }),
    themes: findThemes(wanted),
    avoid: readAvoid(q),
    // "No budget", "money no object": no ceiling, and the finest first.
    sort: PREMIUM.test(wanted) || NO_LIMIT.test(q) ? "premium" : undefined,
    browse: BROWSE.test(wanted) || undefined,
    company: readCompany(wanted, guests),
  };
};

const short = (month: number) => monthNames[month - 1].slice(0, 3);

/** "2 Aug", "2–9 Aug", "30 Aug – 5 Sep", "August". */
export const whenLabel = (w: When) => {
  if (!w.day) return monthNames[w.month - 1];
  if (w.until && w.untilMonth && w.untilMonth !== w.month) return `${w.day} ${short(w.month)} – ${w.until} ${short(w.untilMonth)}`;
  return `${w.day}${w.until ? `–${w.until}` : ""} ${short(w.month)}`;
};
