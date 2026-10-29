import { villas, type Feeling, type Villa } from "@/data/villas";

/**
 * Villa search shared by the hero search panel and the Collections page: reading intent from a typed line,
 * the practical filters (Airbnb-style), and turning both into Explore's URL parameters.
 */

const keywordToFeeling: { keywords: string[]; feeling: Feeling }[] = [
  { keywords: ["disconnect", "disappear", "escape", "silence", "quiet", "alone", "unwind", "rest"], feeling: "disconnect" },
  { keywords: ["inspire", "creativ", "art", "design", "daydream"], feeling: "inspired" },
  { keywords: ["celebrat", "party", "gather", "friends", "birthday", "wedding"], feeling: "celebrate" },
  { keywords: ["nature", "jungle", "forest", "garden", "outdoor", "breathe", "wander", "mountain", "lake"], feeling: "nature" },
  { keywords: ["famil", "kids", "children"], feeling: "family" },
  { keywords: ["privacy", "privat", "secluded", "romantic", "wife", "husband", "couple", "honeymoon", "anniversary", "heal"], feeling: "privacy" },
];

const countryAliases: Record<string, string> = {
  swiss: "Switzerland",
  alps: "Switzerland",
  greek: "Greece",
  italian: "Italy",
  french: "France",
  portuguese: "Portugal",
  indonesian: "Indonesia",
  bali: "Indonesia",
};

const numberWords: Record<string, number> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
const n = `(\\d{1,2}|${Object.keys(numberWords).join("|")})`;
const guestPatterns = [
  new RegExp(`\\b${n}\\s*(?:of\\s+(?:my|our)\\s+)?(?:family|team|friends|people|guests|colleagues|members|adults|of us)`),
  new RegExp(`\\b(?:team|group|party|family)\\s+of\\s+${n}\\b`),
  new RegExp(`\\bfor\\s+${n}\\b`),
];

export const countries = [...new Set(villas.map((v) => v.country))].sort();

const findCountry = (q: string) => {
  const direct = countries.find((c) => new RegExp(`\\b${c.toLowerCase()}\\b`).test(q));
  if (direct) return direct;
  const alias = Object.keys(countryAliases).find((a) => new RegExp(`\\b${a}\\b`).test(q));
  if (alias) return countryAliases[alias];
  return villas.find((v) => q.includes(v.location.toLowerCase().replace(/\s*\d+$/, "")))?.country;
};

const findGuests = (q: string) => {
  if (/\b(couple|honeymoon|the two of us|my (wife|husband|partner))\b/.test(q)) return 2;
  for (const pattern of guestPatterns) {
    const raw = q.match(pattern)?.[1];
    const count = raw ? (numberWords[raw] ?? Number(raw)) : 0;
    if (count >= 2 && count <= 30) return count;
  }
  return undefined;
};

export interface Intent {
  feeling?: Feeling;
  country?: string;
  guests?: number;
}

/** What a typed line asks for. Empty when nothing is recognised. */
export const readIntent = (line: string): Intent => {
  const q = line.toLowerCase();
  return {
    feeling: keywordToFeeling.find(({ keywords }) => keywords.some((k) => new RegExp(`\\b${k}`).test(q)))?.feeling,
    country: findCountry(q),
    guests: findGuests(q),
  };
};

// Practical filters ------------------------------------------------------------------------------

export const priceBands = [
  { id: "lt10", label: "Under €10k", min: 0, max: 10000 },
  { id: "10-25", label: "€10k–25k", min: 10000, max: 25000 },
  { id: "gt25", label: "€25k+", min: 25000, max: Infinity },
] as const;
export type PriceBand = (typeof priceBands)[number]["id"];

/** Each must-have groups the amenity wordings the listings actually use. */
export const mustHaves = [
  { id: "pool", label: "Pool", match: /pool/i },
  { id: "spa", label: "Sauna & spa", match: /sauna|spa|hammam|jacuzzi|massage/i },
  { id: "water", label: "On the water", match: /sea|lake|dock|paddle/i },
  { id: "fireplace", label: "Fireplace", match: /fireplace/i },
  { id: "wine", label: "Wine cellar", match: /wine|vineyard/i },
  { id: "chef", label: "Outdoor kitchen & chef", match: /chef|kitchen|pizza|barbecue|bbq/i },
] as const;
export type MustHave = (typeof mustHaves)[number]["id"];

export const bedroomSteps = [2, 3, 4, 5, 7] as const;

export interface Filters {
  feeling?: Feeling;
  country?: string;
  taste?: string;
  guests?: number;
  bedrooms?: number;
  price?: PriceBand;
  must?: MustHave[];
}

export const matches = (v: Villa, f: Filters) =>
  (!f.feeling || v.feelings.includes(f.feeling)) &&
  (!f.country || v.country === f.country) &&
  (!f.taste || v.archetype === f.taste || v.secondaryArchetype === f.taste) &&
  (!f.guests || v.guests >= f.guests) &&
  (!f.bedrooms || v.bedrooms >= f.bedrooms) &&
  (!f.price || ((band) => !!v.priceFrom && v.priceFrom >= band.min && v.priceFrom < band.max)(priceBands.find((b) => b.id === f.price)!)) &&
  (!f.must?.length || f.must.every((id) => v.amenities.some((a) => mustHaves.find((m) => m.id === id)!.match.test(a))));

export const filterVillas = (f: Filters) => villas.filter((v) => matches(v, f));

export const toParams = (f: Filters) => {
  const params = new URLSearchParams();
  if (f.taste) params.set("taste", f.taste);
  if (f.feeling) params.set("feeling", f.feeling);
  if (f.country) params.set("country", f.country);
  if (f.guests) params.set("guests", String(f.guests));
  if (f.bedrooms) params.set("bedrooms", String(f.bedrooms));
  if (f.price) params.set("price", f.price);
  if (f.must?.length) params.set("must", f.must.join(","));
  return params;
};

export const collectionsHref = (f: Filters) => {
  const qs = toParams(f).toString();
  return qs ? `/collections?${qs}` : "/collections";
};

export const fromParams = (params: URLSearchParams): Filters => ({
  taste: params.get("taste") ?? undefined,
  feeling: (params.get("feeling") as Feeling | null) ?? undefined,
  country: params.get("country") ?? undefined,
  guests: Number(params.get("guests")) || undefined,
  bedrooms: Number(params.get("bedrooms")) || undefined,
  price: priceBands.some((b) => b.id === params.get("price")) ? (params.get("price") as PriceBand) : undefined,
  must: (params.get("must") ?? "").split(",").filter((id): id is MustHave => mustHaves.some((m) => m.id === id)),
});

// Suggestions ------------------------------------------------------------------------------------

/** Lines to start from, shown before anything is typed and matched against what is being typed. */
export const starterLines = [
  "I want to disappear somewhere quiet",
  "I want to disconnect for a week",
  "I want to breathe mountain air",
  "I want to celebrate with 10 friends",
  "I want to daydream by the sea",
  "Slow family time in Italy",
  "A romantic escape for two",
  "Somewhere to rest in the Alps",
];

/**
 * Ways to finish the line being typed: starter lines it is the beginning of, then the line itself
 * completed with what it does not say yet (where, and for how many).
 */
export const completeLine = (line: string, filters: Filters, limit = 4) => {
  const typed = line.trim();
  if (!typed) return starterLines.slice(0, limit);
  const q = typed.toLowerCase();
  const out = starterLines.filter((s) => s.toLowerCase().startsWith(q) && s.toLowerCase() !== q);

  const intent = readIntent(typed);
  const pool = filterVillas({ ...filters, country: undefined });
  if (!intent.country) {
    const byCount = countries
      .map((c) => [c, pool.filter((v) => v.country === c).length] as const)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1]);
    for (const [c] of byCount.slice(0, 2)) out.push(`${typed} in ${c}`);
  }
  if (!intent.guests) out.push(intent.feeling === "celebrate" ? `${typed}, 8 of us` : intent.feeling === "family" ? `${typed}, 6 of us` : `${typed} for two`);
  return [...new Set(out)].slice(0, limit);
};
