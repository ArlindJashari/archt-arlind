import { villas, type Feeling, type Villa } from "@/data/villas";
import { countries, readIntent, readWhen, type Company } from "./intent";
import { companyScores, villaSuits } from "./company";
import { themeById, villaHasTheme, villaText, type ThemeId } from "./themes";

export { themes, themeById, type ThemeId } from "./themes";

/**
 * Villa search shared by the hero search panel and the Collections page: the practical filters, line
 * completions, seasons and offers, and Collections' URL parameters. Reading a typed line lives in `intent.ts`.
 */

export { countries, monthNames, readBudget, readIntent, readWhen, whenLabel, type Budget, type Intent, type When } from "./intent";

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
  /** Most a week may cost (€); the hero search's budget. */
  maxPrice?: number;
  /** "price": the most accessible first, for a budget below the collection or a line asking for value. */
  sort?: "price" | "premium";
  /** Setting, house and days ("sea", "pool", "modern"); a villa must offer each. */
  themes?: ThemeId[];
  /** Ruled out: these countries and themes are excluded; "adults only" puts family houses last. */
  notCountries?: string[];
  notThemes?: ThemeId[];
  adultsOnly?: boolean;
  /** Who is coming ("my wife": a couple): houses read as made for that party (see `lib/company.ts`). */
  company?: Company;
  must?: MustHave[];
  /** Check-in / check-out dates (YYYY-MM-DD). */
  from?: string;
  to?: string;
}

export const companyLabel: Record<Company, string> = { couple: "For two", family: "For the family", friends: "With friends", alone: "On your own" };
const companies = Object.keys(companyLabel) as Company[];

/** The budget ceilings the hero search offers (€ a week). */
export const budgetSteps = [10000, 25000, 50000] as const;

export const matches = (v: Villa, f: Filters) =>
  (!f.feeling || v.feelings.includes(f.feeling)) &&
  (!f.country || v.country === f.country) &&
  (!f.taste || v.archetype === f.taste || v.secondaryArchetype === f.taste) &&
  (!f.guests || v.guests >= f.guests) &&
  (!f.bedrooms || v.bedrooms >= f.bedrooms) &&
  (!f.price || ((band) => !!v.priceFrom && v.priceFrom >= band.min && v.priceFrom < band.max)(priceBands.find((b) => b.id === f.price)!)) &&
  (!f.maxPrice || (!!v.priceFrom && v.priceFrom <= f.maxPrice)) &&
  (!f.themes?.length || f.themes.every((t) => villaHasTheme(v, t))) &&
  !f.notCountries?.includes(v.country) &&
  (!f.company || villaSuits(v, f.company)) &&
  !f.notThemes?.some((t) => villaHasTheme(v, t)) &&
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
  if (f.maxPrice) params.set("max", String(f.maxPrice));
  if (f.sort) params.set("sort", f.sort);
  if (f.themes?.length) params.set("themes", f.themes.join(","));
  if (f.notCountries?.length) params.set("notCountry", f.notCountries.join(","));
  if (f.notThemes?.length) params.set("notThemes", f.notThemes.join(","));
  if (f.adultsOnly) params.set("adults", "only");
  if (f.company) params.set("for", f.company);
  if (f.must?.length) params.set("must", f.must.join(","));
  if (f.from) params.set("from", f.from);
  if (f.to) params.set("to", f.to);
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
  maxPrice: Number(params.get("max")) || undefined,
  sort: params.get("sort") === "price" ? "price" : params.get("sort") === "premium" ? "premium" : undefined,
  themes: (params.get("themes") ?? "").split(",").filter((t): t is ThemeId => t in themeById),
  notCountries: (params.get("notCountry") ?? "").split(",").filter((c) => countries.includes(c)),
  notThemes: (params.get("notThemes") ?? "").split(",").filter((t): t is ThemeId => t in themeById),
  adultsOnly: params.get("adults") === "only" || undefined,
  company: companies.find((c) => c === params.get("for")),
  must: (params.get("must") ?? "").split(",").filter((id): id is MustHave => mustHaves.some((m) => m.id === id)),
  from: /^\d{4}-\d{2}-\d{2}$/.test(params.get("from") ?? "") ? params.get("from")! : undefined,
  to: /^\d{4}-\d{2}-\d{2}$/.test(params.get("to") ?? "") ? params.get("to")! : undefined,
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
 * Ways to finish the line being typed: starter lines it is the beginning of (once two letters are in), then,
 * when the line already says something we understand, the line completed with what it does not say yet
 * (where, and for how many). A line that matches nothing gets nothing, so the search stays closed.
 */
export const completeLine = (line: string, filters: Filters, limit = 4) => {
  const typed = line.trim();
  if (typed.length < 2) return [];
  const q = typed.toLowerCase();
  const out = starterLines.filter((s) => s.toLowerCase().startsWith(q) && s.toLowerCase() !== q);

  const intent = readIntent(typed);
  if (intent.feeling || intent.country || intent.guests) {
    const pool = filterVillas({ ...filters, country: undefined });
    if (!intent.country) {
      const byCount = countries
        .map((c) => [c, pool.filter((v) => v.country === c).length] as const)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]);
      for (const [c] of byCount.slice(0, 2)) out.push(`${typed} in ${c}`);
    }
    if (!intent.guests) out.push(intent.feeling === "celebrate" ? `${typed}, 8 of us` : intent.feeling === "family" ? `${typed}, 6 of us` : `${typed} for two`);
  }
  return [...new Set(out)].slice(0, limit);
};

// Seasons and off-season offers ----------------------------------------------------------------------

/**
 * The share taken off a villa's weekly price in its low season. A placeholder until rates are agreed
 * with each owner; it lives here so it changes in one place.
 */
export const OFF_SEASON_DISCOUNT = 0.2;

const alpine = /verbier|courchevel|val d'is[eè]re/i;
const tropical = ["Caribbean", "Indonesia"];

/** The months (1-12) a villa is in its low season, from its climate: ski, tropical or Mediterranean and lakes. */
export const lowSeason = (v: Villa): number[] => {
  if (alpine.test(v.location) || v.amenities.some((a) => /ski room/i.test(a))) return [5, 6, 9, 10, 11];
  if (tropical.includes(v.country)) return [5, 6, 7, 8, 9, 10];
  return [11, 12, 1, 2, 3];
};

/** The month (1-12) a typed line says the stay is in, if it says one. */
export const readMonth = (line: string): number | undefined => readWhen(line)?.month;

export const isLowSeason = (v: Villa, month: number) => lowSeason(v).includes(month);

export const offSeasonPrice = (v: Villa) => (v.priceFrom ? Math.round((v.priceFrom * (1 - OFF_SEASON_DISCOUNT)) / 5) * 5 : undefined);

// Ranking ----------------------------------------------------------------------------------------

/**
 * Orders villas that already match by how well they fit, so short lists (the hero shows three) and the first
 * page of a long collection lead with the best: the feeling as the villa's main one, a house sized for the
 * party rather than far larger, a price near the budget rather than far under it. Ties keep the curated order.
 */
export const rankVillas = (list: Villa[], f: Filters) => {
  if (f.sort === "price") return byPrice(list);
  if (f.sort === "premium") return byPrice(list).reverse();
  const score = (v: Villa) => {
    let s = 0;
    if (f.feeling) s += v.feelings[0] === f.feeling ? 3 : 1;
    if (f.taste) s += v.archetype === f.taste ? 2 : 1;
    // A party of 4 is better served by a house for 6 than one for 24.
    if (f.guests) s -= Math.min(2, (v.guests - f.guests) / Math.max(f.guests, 2) / 2);
    // Within budget, the closer to it the more house for the money.
    if (f.maxPrice && v.priceFrom) s += Math.min(1, v.priceFrom / f.maxPrice);
    // "No kids": houses made for families come last (we hold no adults-only data, so none are hidden).
    if (f.adultsOnly && (v.feelings[0] === "family" || v.archetype === "Family Sanctuary")) s -= 5;
    // The houses most clearly made for the party lead (a two-bedroom house for a couple before a four).
    if (f.company) s += Math.min(3, companyScores(v)[f.company]) / 2;
    return s;
  };
  return list
    .map((v, i) => ({ v, i, s: score(v) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map(({ v }) => v);
};

/** The most accessible first; houses priced on request last. Ties keep the curated order. */
export const byPrice = (list: Villa[]) =>
  list
    .map((v, i) => ({ v, i }))
    .sort((a, b) => (a.v.priceFrom ?? Infinity) - (b.v.priceFrom ?? Infinity) || a.i - b.i)
    .map(({ v }) => v);

// Finding villas for a line ------------------------------------------------------------------------

const STOP = new Set(
  "a an the and or but to of in on at for with by from into about we our us i me my you your want wants wanted would like love looking look need needs some somewhere something place places villa villas house houses home stay stays trip holiday holidays vacation get go going be is are was have has just really very please can could find best good nice great beautiful lovely perfect amazing where what which when who how why there here see seeing any anything some near ideal ideally maybe perhaps also too much more most own will shall should might may".split(" ")
);
const stem = (w: string) => w.replace(/(?:ing|ed|es|s)$/, "");

/** Villas whose own text shares the line's meaningful words, best first; the last resort for any line. */
export const villasByWords = (line: string, pool: Villa[] = villas) => {
  const words = [...new Set(line.toLowerCase().split(/[^a-zà-ÿ']+/).filter((w) => w.length > 2 && !STOP.has(w)).map(stem))].filter((w) => w.length > 2);
  if (!words.length) return [];
  const texts = pool.map((v) => villaText(v));
  // A word most villas use ("light", "view") tells nothing apart; only distinctive words count, the rarer the more.
  const weight = (w: string) => {
    const share = texts.filter((t) => t.includes(w)).length / texts.length;
    return share === 0 || share > 0.25 ? 0 : 1 - share;
  };
  const weights = words.map((w) => [w, weight(w)] as const).filter(([, k]) => k > 0);
  if (!weights.length) return [];
  return pool
    .map((v, i) => ({ v, score: weights.reduce((sum, [w, k]) => sum + (texts[i].includes(w) ? k : 0), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.v);
};

export type SearchMode =
  /** Everything asked is met. */
  | "fit"
  /** The budget is below what fits the rest, or the line asks for value: the same houses, most accessible first. */
  | "value"
  /** No house has every theme asked: those with the most of them. */
  | "near"
  /** Nothing was understood, but villas share the line's words. */
  | "words"
  | "none";

/**
 * What to show for a set of filters (and the line they came from), so a search is never a dead end:
 * an exact fit when there is one, else the nearest honest alternative, in that order.
 */
export const findVillas = (
  f: Filters,
  opts: { line?: string; accessible?: boolean; browse?: boolean; month?: number } = {}
): { mode: SearchMode; results: Villa[] } => {
  // A line that asks for nothing we read (no filter, no month, not "surprise me") is matched on its words only:
  // showing the whole collection as a "fit" would answer a question nobody asked.
  const asked = !!(
    f.feeling || f.country || f.guests || f.maxPrice || f.themes?.length || f.taste || f.sort || f.notCountries?.length || f.notThemes?.length || f.adultsOnly || f.company || opts.browse || opts.month || opts.accessible
  );
  if (!asked) {
    const byWords = opts.line ? villasByWords(opts.line) : [];
    return byWords.length ? { mode: "words", results: byWords } : { mode: "none", results: [] };
  }
  // With a month, houses in their season come first (a December line leads with the chalets); those in their
  // quiet season still appear, and are offered at the off-season rate.
  const seasonal = (list: Villa[]) => (opts.month ? [...list.filter((v) => !isLowSeason(v, opts.month!)), ...list.filter((v) => isLowSeason(v, opts.month!))] : list);
  const exact = filterVillas(f);
  const loose = { ...f, maxPrice: undefined };
  if (opts.accessible && filterVillas(loose).length) return { mode: "value", results: byPrice(filterVillas(loose)) };
  if (exact.length) return { mode: "fit", results: seasonal(rankVillas(exact, f)) };
  // No house made for this party has the rest: the houses that do, those nearest to suiting the party first.
  const anyParty = f.company ? filterVillas({ ...f, company: undefined }) : [];
  if (anyParty.length) return { mode: "fit", results: seasonal(rankVillas(anyParty, f)) };
  // Who is coming only ever orders the houses from here on: it is never what leaves a search empty.
  const looseAny = { ...loose, company: undefined };
  if (f.maxPrice && filterVillas(looseAny).length) return { mode: "value", results: byPrice(filterVillas(looseAny)) };
  if (f.themes?.length || f.feeling) {
    // No house has everything: keep the hard limits (place, party size) and rank by how many of the wishes
    // (each theme, and the feeling) a house meets.
    const rest = filterVillas({ country: f.country, guests: f.guests, notCountries: f.notCountries, notThemes: f.notThemes });
    const scored = rest
      .map((v) => ({ v, n: (f.themes ?? []).filter((t) => villaHasTheme(v, t)).length + (f.feeling && v.feelings.includes(f.feeling) ? 1 : 0) }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n);
    if (scored.length) return { mode: "near", results: scored.map((x) => x.v) };
  }
  return { mode: "none", results: [] };
};
