import type { Villa } from "@/data/villas";

/**
 * Themes: what a line asks of the setting, the house or the days, beyond feeling, place and numbers:
 * "by the sea", "in the mountains", "with a pool", "a sauna", "modern", "rustic", "ski", "wine". Each has
 * the words people type for it and a test on the villa's own text (location, atmosphere, materials,
 * amenities, descriptions), so it works for any villa added later without tagging.
 */

export type ThemeId =
  | "sea"
  | "lake"
  | "water"
  | "mountains"
  | "countryside"
  | "tropical"
  | "village"
  | "pool"
  | "spa"
  | "chef"
  | "view"
  | "modern"
  | "traditional"
  | "organic"
  | "art"
  | "landmark"
  | "fireplace"
  | "cinema"
  | "gym"
  | "tennis"
  | "golf"
  | "wine"
  | "boat"
  | "yoga"
  | "kids"
  | "sunset"
  | "garden"
  | "outdoors"
  | "warm";

interface Theme {
  id: ThemeId;
  /** Shown as a removable token. */
  label: string;
  /** The words people type for it (on a lower-cased line). */
  words: RegExp;
  /** True when the villa offers it. */
  villa: (text: string, v: Villa) => boolean;
}

const has = (re: RegExp) => (text: string) => re.test(text);

export const themes: Theme[] = [
  {
    id: "sea",
    label: "By the sea",
    words: /\b(sea|seas|seaside|seafront|sea ?views?|beach(?:es|y|front)?|coast(?:al|line)?|ocean(?:front)?|shore(?:line)?|island|islands|mediterranean|aegean|atlantic|adriatic|cove|bay|surf(?:ing)?|snorkel(?:ling)?|sand)\b/,
    // "Beach" counts only away from lakes (Lake Garda has a lake beach); "cove" only as a word ("snow-covered").
    villa: (text, v) =>
      /\bsea\b|seaside|coast|ocean|aegean|atlantic|adriatic|\bcove\b|cliffside|algarve|mykonos|comporta|cadaqu|barth|roccamare|brittany|puglia/.test(text) ||
      (/beach/.test(text) && !/lake/i.test(v.location)),
  },
  { id: "lake", label: "By a lake", words: /\b(lakes?|lakeside|lakefront|lake ?views?)\b/, villa: has(/\blake\b|lakeside|lake-/) },
  { id: "water", label: "On the water", words: /\b(by the water|on the water|near (?:the )?water|close to (?:the )?water|waterfront|water's edge|waterside|direct access to the water)\b/, villa: has(/waterfront|water's edge|private path to the (sea|lake|beach)|sea access|private dock/) },
  {
    id: "mountains",
    label: "Mountains",
    words: /\b(mountains?|alps|alpine|ski(?:s|ing|er|ers)?|snow(?:y|board(?:ing)?)?|slopes?|chalets?|peaks?|apr[eè]s|winter sports?)\b/,
    // Alpine houses, not every description that mentions a mountain on the horizon ("between mountain and sky").
    villa: has(/alpine|\bski|chalet|slopes|verbier|courchevel|val d'is/),
  },
  {
    id: "countryside",
    label: "Countryside",
    words: /\b(countryside|country house|vineyards?|olive (?:groves?|trees?)|farm(?:house)?|rural|rolling hills|hills(?:ide)?|wine country|cypress(?:es)?|estate)\b/,
    villa: has(/countryside|vineyard|olive|farmhouse|hills|cork oak|estate|tuscan|cypress|pine woods|botanical|valle/),
  },
  { id: "tropical", label: "Tropical", words: /\b(tropical|tropics|jungle|rainforest|palms?|palm trees|exotic)\b/, villa: has(/tropical|jungle|bali|palm|bamboo/) },
  {
    id: "village",
    label: "Near a village",
    words: /\b(village|town|city|city break|walk(?:ing)? (?:distance )?to (?:the )?(?:town|village|restaurants|shops|bars)|restaurants nearby|close to (?:town|restaurants|shops)|nightlife|central|in town|near (?:a )?town|explor(?:e|ing|ation)|sightseeing|culture)\b/,
    villa: has(/village|\btown\b|centre|center|heart of|steps from/),
  },
  { id: "pool", label: "Pool", words: /\b(pool|pools|swim(?:ming)?|infinity)\b/, villa: has(/pool/) },
  {
    id: "spa",
    label: "Spa & sauna",
    words: /\b(spa|sauna|saunas|hammam|hot ?tubs?|jacuzzis?|whirlpool|wellness|massages?|steam room|treatments?)\b/,
    villa: has(/\bspa\b|sauna|hammam|jacuzzi|hot tub|massage|wellness/),
  },
  { id: "chef", label: "Private chef", words: /\b(chefs?|catered|catering|cook(?:s|ed)? for us|meals included|staffed|staff|butler|fully hosted|hosted|eat well|good food|great food|foodies?|gourmet|michelin|fine dining)\b/, villa: has(/chef|hosted|staff/) },
  { id: "view", label: "A view", words: /\b(views?|panoram\w*|vista|overlooking|outlook)\b/, villa: has(/view|panoram/) },
  {
    id: "modern",
    label: "Modern",
    words: /\b(modern|contemporary|minimal(?:ist|ism)?|sleek|clean lines|glass house|concrete|brutalis[mt]|designer)\b/,
    villa: (text, v) => ["Modern Statement", "Minimal Zen", "Sculptural Escape"].includes(v.archetype) || /contemporary|modern|minimal|concrete|floor-to-ceiling glass/.test(text),
  },
  {
    id: "traditional",
    label: "Traditional",
    words: /\b(rustic|traditional|historic(?:al)?|authentic|stone house|old[- ]world|old stone|heritage|classic(?:al)?|timber|wooden|log cabin|cabin|charming|charm|ch[aâ]teau|castle|manor|palazzo|mansion|masseria|finca|quinta)\b/,
    villa: has(/rustic|traditional|historic|stone|farmhouse|classic|timber|century|terracotta/),
  },
  {
    // Warm, natural materials and houses grown from their land: the taste quiz's "organic" and "warm and natural".
    id: "organic",
    label: "Natural & organic",
    words: /\b(organic|natural (?:interiors?|materials?|house|style|design|textures?)|earthy|wood and stone|stone and wood|raw materials?)\b/,
    villa: (text, v) => ["Nature Immersion", "Minimal Zen", "Sculptural Escape"].includes(v.archetype) || /organic|earthy|natural materials|clay|lime plaster|linen|raw wood/.test(text),
  },
  {
    id: "art",
    label: "Art & character",
    words: /\b(eclectic|artful|art[- ]filled|art collection|artworks?|galler(?:y|ies)|collector'?s?|curated|characterful|quirky|bohemian|boho)\b/,
    villa: (text, v) => v.archetype === "Art House Living" || v.secondaryArchetype === "Art House Living" || /eclectic|\bart\b|artwork|gallery|collector|curated|bohemian/.test(text),
  },
  {
    id: "landmark",
    label: "Architectural landmark",
    words: /\b(architectural (?:landmark|stay|gem|icon|house|masterpiece)|landmark|iconic (?:house|villa|architecture)|award[- ]winning|statement (?:house|villa|architecture)|(?:striking|beautiful|great|amazing|stunning|remarkable|unique) architecture|architect[- ]designed|designed by an architect)\b/,
    villa: (text, v) => ["Sculptural Escape", "Modern Statement"].includes(v.archetype) || /landmark|iconic|award|architect|sculpt|statement/.test(text),
  },
  { id: "fireplace", label: "Fireplace", words: /\b(fireplaces?|fire ?place|log fires?|wood ?burner|fire ?pit|cosy|cozy)\b/, villa: has(/fireplace|cosy/) },
  { id: "cinema", label: "Cinema", words: /\b(cinema|movies?|films?|home theat(?:er|re)|screening room)\b/, villa: has(/cinema|movie/) },
  { id: "gym", label: "Gym", words: /\b(gym|fitness|work ?out)\b/, villa: has(/\bgym\b|fitness/) },
  { id: "tennis", label: "Tennis", words: /\b(tennis|padel)\b/, villa: has(/tennis|padel/) },
  { id: "golf", label: "Golf", words: /\b(golf(?:ing|er|ers)?)\b/, villa: has(/golf/) },
  { id: "wine", label: "Wine", words: /\b(wine|wines|wine ?cellar|wine tasting|vino|sommelier|vineyards?|winery|wineries)\b/, villa: has(/wine|vineyard/) },
  { id: "boat", label: "Boating", words: /\b(boats?|boating|dock|jetty|paddle ?boards?|kayaks?|kayaking|sup|water ?sports)\b/, villa: has(/dock|paddle|boat/) },
  { id: "yoga", label: "Yoga & meditation", words: /\b(yoga|meditat\w*|mindful\w*|pilates)\b/, villa: has(/yoga|meditation|wellness/) },
  { id: "kids", label: "For children", words: /\b(playground|kids'? pool|children'?s pool|kid friendly|child friendly|family friendly)\b/, villa: has(/playground|children's pool|family ease/) },
  { id: "sunset", label: "Sunsets", words: /\b(sunsets?|golden hour)\b/, villa: has(/sunset/) },
  { id: "garden", label: "Garden", words: /\b(gardens?|lawns?|green space|grounds|park)\b/, villa: has(/garden|lawn|park/) },
  {
    id: "warm",
    label: "Sun & warmth",
    words: /\b(sun|sunny|sunshine|sunbath\w*|warm|warmth|hot weather|heat|tan|tanning|cocktails?|summer vibes|tropical weather)\b/,
    // Anywhere but the snow.
    villa: (text) => !/alpine|\bski|chalet|verbier|courchevel|val d'is/.test(text),
  },
  { id: "outdoors", label: "Outdoors", words: /\b(hik(?:e|es|ing)|trails?|walks?|walking|cycling|bik(?:e|es|ing)|outdoors?|adventur(?:e|es|ous))\b/, villa: has(/mountain|alpine|hills|nature|woods|trail|garden|outdoor/) },
];

export const themeById = Object.fromEntries(themes.map((t) => [t.id, t])) as Record<ThemeId, Theme>;

/** The themes a (negation-free) line asks for, in the order written. */
export const findThemes = (q: string): ThemeId[] =>
  themes
    .map((t) => ({ id: t.id, at: q.search(t.words) }))
    .filter((t) => t.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map((t) => t.id);

/** Everything a villa says about itself, lower-cased, for themes and for matching free words. */
export const villaText = (v: Villa) =>
  [v.name, v.location, v.country, v.archetype, v.secondaryArchetype, ...v.atmosphere, ...v.experienceTags, ...v.materials, ...v.amenities, v.bestFor, v.shortDescription, v.longStory, v.feelsLike, ...v.whyGuestsChooseIt]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

export const villaHasTheme = (v: Villa, id: ThemeId) => themeById[id].villa(villaText(v), v);
