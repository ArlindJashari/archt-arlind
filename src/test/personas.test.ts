import { describe, it, expect } from "vitest";
import type { Villa } from "@/data/villas";
import { readIntent } from "@/lib/intent";
import { findVillas, isLowSeason, type Filters, type SearchMode, type ThemeId } from "@/lib/search";
import { villaHasTheme } from "@/lib/themes";

// Fixed "now" (30 October 2026) so relative dates are stable.
const now = new Date(2026, 9, 30);

/** The search a line leads to, exactly as the hero runs it (no hand-made choices). */
const search = (line: string) => {
  const i = readIntent(line, now);
  const filters: Filters = {
    feeling: i.feeling,
    country: i.country,
    guests: i.guests,
    maxPrice: i.budget?.weekly,
    themes: i.themes,
    sort: i.sort,
    notCountries: i.avoid.countries,
    notThemes: i.avoid.themes,
    adultsOnly: i.avoid.adultsOnly,
  };
  return { intent: i, ...findVillas(filters, { line, accessible: i.budget?.accessible, browse: i.browse, month: i.when?.month }) };
};

interface Expect {
  /** What the line rules out. */
  notCountries?: string[];
  notThemes?: ThemeId[];
  notMonths?: number[];
  adultsOnly?: boolean;
  /** No villa shown may satisfy this. */
  none?: (v: Villa) => boolean;
  /** The search must lead somewhere (default true). */
  results?: boolean;
  mode?: SearchMode | SearchMode[];
  themes?: ThemeId[];
  country?: string | null;
  guests?: number | null;
  month?: number | null;
  feeling?: string | null;
  /** The first villa shown must satisfy this. */
  top?: (v: Villa) => boolean;
}

const on = (t: ThemeId) => (v: Villa) => villaHasTheme(v, t);

// Personas, and the ways each of them writes.
const personas: Record<string, [string, Expect][]> = {
  "in a hurry, on a phone": [
    ["sea", { themes: ["sea"], top: on("sea") }],
    ["beach villa", { themes: ["sea"], top: on("sea") }],
    ["ski", { themes: ["mountains"], top: on("mountains") }],
    ["lake como", { country: "Italy", top: on("lake") }],
    ["pool", { themes: ["pool"] }],
    ["mykonos 8 ppl", { country: "Greece", guests: 8 }],
    ["bali", { country: "Indonesia" }],
    ["tuscany aug", { country: "Italy", month: 8 }],
  ],
  "says it plainly": [
    ["I want to go to sea", { themes: ["sea"], top: on("sea") }],
    ["I want to go to the beach", { themes: ["sea"], top: on("sea") }],
    ["take me to the mountains", { themes: ["mountains"], top: on("mountains") }],
    ["somewhere by the ocean", { themes: ["sea"], top: on("sea") }],
    ["a house on the water", { themes: ["water"] }],
  ],
  "asks a question": [
    ["do you have anything by the sea?", { themes: ["sea"], top: on("sea") }],
    ["Any villas with a private chef in Verbier?", { themes: ["chef"], country: "Switzerland", top: on("chef") }],
    ["what do you have in Greece for 10?", { country: "Greece", guests: 10 }],
    ["is there a chalet with a hot tub?", { themes: ["mountains", "spa"], top: on("spa") }],
    ["where can we ski with kids?", { themes: ["mountains"], top: on("mountains") }],
  ],
  "dictates a long sentence": [
    [
      "hi we are a family of five two kids and a baby looking for somewhere with a pool not too far from the beach in late july maybe portugal or spain budget is flexible",
      { guests: 5, month: 7, themes: ["pool", "sea"], top: on("sea") },
    ],
    ["so basically me my husband and our three kids want a quiet lake house in italy for the first two weeks of august", { guests: 5, country: "Italy", month: 8, top: on("lake") }],
  ],
  "luxury seeker": [
    ["the most exclusive villa you have", { mode: "fit" }],
    ["something spectacular with staff and a chef", { themes: ["chef"], top: on("chef") }],
    ["ultra private estate with a helipad", {}],
    ["money is no object, best chalet in verbier", { country: "Switzerland", top: on("mountains") }],
  ],
  honeymooners: [
    ["honeymoon somewhere romantic with a view", { feeling: "privacy", guests: 2, top: on("view") }],
    ["just married, need privacy and sunsets", { feeling: "privacy", themes: ["sunset"] }],
    ["anniversary in a villa with a sea view for two", { guests: 2, themes: ["sea"], top: on("sea") }],
  ],
  "group organiser": [
    ["corporate retreat for 14 people with good wifi", { guests: 14 }],
    ["team offsite 12 people italy", { guests: 12, country: "Italy" }],
    ["30th birthday, 10 friends, pool and party", { guests: 10, feeling: "celebrate", top: on("pool") }],
    ["wedding party for 16 guests by the lake", { guests: 16, themes: ["lake"] }],
  ],
  "wellness seeker": [
    ["yoga and meditation", { themes: ["yoga"], top: on("yoga") }],
    ["detox week with spa and sauna", { feeling: "disconnect", themes: ["spa"], top: on("spa") }],
    ["I need to rest, massage, silence", { feeling: "disconnect", top: on("spa") }],
    ["I'm burnt out and need a break", { feeling: "disconnect" }],
  ],
  "design lover": [
    ["brutalist architecture", { themes: ["modern"], top: on("modern") }],
    ["I love modern minimal houses", { themes: ["modern"], top: on("modern") }],
    ["something with concrete and glass", { themes: ["modern"], top: on("modern") }],
    ["architect designed house in portugal", { country: "Portugal" }],
  ],
  "food and wine": [
    ["wine tasting in tuscany", { country: "Italy", themes: ["wine"] }],
    ["vineyard stay", { themes: ["countryside", "wine"], top: on("wine") }],
    ["private chef and wine cellar", { themes: ["chef", "wine"] }],
  ],
  "ski family": [
    ["ski in ski out chalet for 2 families", { themes: ["mountains"], top: on("mountains") }],
    ["christmas skiing with kids, hot tub", { month: 12, themes: ["mountains", "spa"], top: on("mountains") }],
    ["half term ski trip, 4 adults 4 kids", { guests: 8, themes: ["mountains"] }],
  ],
  "types with slips": [
    ["i wanna go too the see", { themes: ["sea"], top: on("sea") }],
    ["vila with pul near the beatch", { themes: ["pool", "sea"], top: on("sea") }],
    ["famly holiday in itali", { feeling: "family", country: "Italy" }],
    ["chalet in the alpes", { themes: ["mountains"], country: "Switzerland" }],
    ["somwhere quite in the montains", { feeling: "disconnect", themes: ["mountains"] }],
    ["greec island for 6", { country: "Greece", guests: 6, themes: ["sea"] }],
  ],
  "says what they don't want": [
    ["no kids, just adults by the sea", { feeling: null, themes: ["sea"], adultsOnly: true, top: (v) => v.feelings[0] !== "family" && v.archetype !== "Family Sanctuary" }],
    ["adults only villa in italy", { adultsOnly: true, country: "Italy" }],
    ["anywhere but not in august", { month: null, notMonths: [8] }],
    ["not italy, greece please", { country: "Greece", notCountries: ["Italy"], none: (v) => v.country === "Italy" }],
    ["anything but italy", { notCountries: ["Italy"], none: (v) => v.country === "Italy" }],
    ["somewhere warm, no ski please", { notThemes: ["mountains"], none: on("mountains") }],
    ["not the mountains", { notThemes: ["mountains"], none: on("mountains") }],
    ["a villa without a pool", { notThemes: ["pool"], none: on("pool") }],
    ["beach but no pool needed", { themes: ["sea"], notThemes: [] }],
    ["don't need a chef, just quiet", { feeling: "disconnect", notThemes: [] }],
    ["family trip, not by the sea", { feeling: "family", notThemes: ["sea"], none: on("sea") }],
    ["somewhere warm without crowds", {}],
  ],
  "only a mood": [
    ["surprise me", { mode: "fit" }],
    ["I'm tired", { feeling: "disconnect" }],
    ["somewhere magical", {}],
    ["inspire me", { mode: "fit" }],
    ["need a break from the city", { feeling: "disconnect" }],
  ],
  "only a price or a date": [
    ["under 20k", { mode: "fit" }],
    ["cheapest you have", { mode: "value" }],
    ["next week", { month: 11, mode: "fit" }],
    ["christmas", { month: 12, mode: "fit" }],
    ["80€ a night", { mode: "value" }],
  ],
  "round two: unseen lines": [
    ["Looking for a seafront property with direct beach access for our extended family of 12 in early July", { guests: 12, month: 7, themes: ["sea"], top: on("sea") }],
    ["quiet spot to write my book, ideally near water, Sept-Oct", { feeling: "disconnect", themes: ["water"] }],
    ["girls trip! 6 of us, sun, pool, cocktails 🍹", { guests: 6, themes: ["pool", "warm"], top: (v) => !on("mountains")(v) }],
    ["We'd love something historic with character in Italy, maybe a farmhouse", { country: "Italy", themes: ["traditional"] }],
    ["need snow + spa + good restaurants nearby", { themes: ["mountains", "spa"], top: on("mountains") }],
    ["luxury villa mediterranean july 10 guests budget 50000", { guests: 10, month: 7, themes: ["sea"], top: on("sea") }],
    ["Christmas with the whole family in the snow, 10 people, chef please", { guests: 10, month: 12, themes: ["mountains", "chef"], top: on("chef") }],
    ["villa with tennis court and pool for 8 in tuscany", { guests: 8, country: "Italy", top: on("tennis") }],
    ["golf trip for 4 guys in portugal", { guests: 4, country: "Portugal", top: on("golf") }],
    ["Ibiza party villa 15 people", { guests: 15, feeling: "celebrate", country: "Spain" }],
    ["a desert retreat", { mode: "words" }],
    ["best villa for a proposal", { feeling: "privacy" }],
    ["I just want to sleep and eat well", { feeling: "disconnect", themes: ["chef"] }],
    ["where should I go in december?", { month: 12, top: (v) => !isLowSeason(v, 12) }],
    ["city break in paris", { country: "France", themes: ["village"] }],
  ],
  "round three: unseen lines": [
    ["Need sun and sea asap", { themes: ["warm", "sea"], top: on("sea") }],
    ["a cabin in the woods with a fireplace", { feeling: "nature", themes: ["fireplace"], top: on("fireplace") }],
    ["we love skiing but also want a pool and sauna, 6 adults, feb", { guests: 6, month: 2, themes: ["mountains", "pool", "spa"], top: on("mountains") }],
    ["somewhere green and quiet near a lake, 4 people", { guests: 4, themes: ["lake"], top: on("lake") }],
    ["where can I see the northern lights", { results: false }],
    ["a romantic weekend, champagne and sunset", { feeling: "privacy", top: on("sunset") }],
    ["beachfront, private chef, 10 guests, august, money no object", { feeling: null, guests: 10, themes: ["sea", "chef"] }],
    ["just looking", { mode: "fit" }],
    ["help", { mode: "fit" }],
    ["villa", { mode: "fit" }],
    ["show me something in spain", { country: "Spain" }],
    ["big pool, big garden, big table, big family", { feeling: "family", themes: ["pool", "garden"] }],
    ["a château in france", { country: "France", themes: ["traditional"] }],
    ["an island hideaway", { themes: ["sea"], top: on("sea") }],
    ["Is anything available for New Year's Eve for 14 people?", { guests: 14, month: 12 }],
  ],
};



describe.each(Object.entries(personas))("%s", (_, lines) => {
  it.each(lines)("%s", (line, want) => {
    const { intent, mode, results } = search(line);
    if (want.results === false) expect(results.length, "nothing honest to show").toBe(0);
    else expect(results.length, "leads somewhere").toBeGreaterThan(0);
    if (want.mode) expect([want.mode].flat(), "mode").toContain(mode);
    if (want.themes) for (const t of want.themes) expect(intent.themes, "themes").toContain(t);
    if (want.country !== undefined) expect(intent.country ?? null, "country").toBe(want.country);
    if (want.guests !== undefined) expect(intent.guests ?? null, "guests").toBe(want.guests);
    if (want.month !== undefined) expect(intent.when?.month ?? null, "month").toBe(want.month);
    if (want.feeling !== undefined) expect(intent.feeling ?? null, "feeling").toBe(want.feeling);
    if (want.top) expect(want.top(results[0]), `top villa (${results[0]?.name}) fits`).toBe(true);
    if (want.notCountries) expect(intent.avoid.countries, "ruled-out countries").toEqual(want.notCountries);
    if (want.notThemes) for (const t of want.notThemes) expect(intent.avoid.themes, "ruled-out themes").toContain(t);
    if (want.notMonths) expect(intent.avoid.months, "ruled-out months").toEqual(want.notMonths);
    if (want.adultsOnly !== undefined) expect(!!intent.avoid.adultsOnly, "adults only").toBe(want.adultsOnly);
    if (want.none) expect(results.filter(want.none).map((v) => v.name), "ruled out but shown").toEqual([]);
  });
});
