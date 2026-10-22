import type { PhotoId } from "./imagery";
import type { TraitWeights } from "./traits";

export interface TasteProfile {
  id: string;
  name: string;
  /** One memorable line, used on the share card. */
  tagline: string;
  description: string;
  hero: PhotoId;
  gallery: [PhotoId, PhotoId, PhotoId];
  atmospheres: string[];
  experiences: string[];
  properties: string[];
  /** The profile's ideal trait vector. Scoring compares a person's answers against it (see docs/taste-framework.md). */
  prototype: TraitWeights;
}

export const profiles: TasteProfile[] = [
  {
    id: "quiet-purist",
    name: "The Quiet Purist",
    tagline: "Calm is the luxury.",
    description: "You hear a room before you see it. You are drawn to pale timber, honest proportions and light that does the decorating, spaces where nothing is asked of you.",
    hero: "zenRoom",
    gallery: ["timberCeiling", "shojiWindow", "bedLinen"],
    atmospheres: ["Still", "Soft-lit", "Uncluttered"],
    experiences: ["Slow mornings with nothing planned", "Bathhouse and sauna rituals", "Walking meditations", "Reading by a window"],
    properties: ["Timber pavilions", "Minimalist retreats", "Quiet design hotels"],
    prototype: { "language:minimalist": 3, "material:timber": 2, "material:stone": 1, "atmosphere:serene": 3, "space:open": 2, "motive:restore": 3, "landscape:forest": 1, "stay:cabin": 1, "stay:hotel": 1 },
  },
  {
    id: "canopy-dweller",
    name: "The Canopy Dweller",
    tagline: "Home is wherever the trees are.",
    description: "You would rather be sheltered by a forest than shown a view of one. Timber, green light and the sound of leaves matter more to you than any square metre of marble.",
    hero: "treehouse",
    gallery: ["forestCanopy", "jungleDeck", "timberCeiling"],
    atmospheres: ["Green", "Enveloping", "Quietly wild"],
    experiences: ["Forest bathing", "Outdoor soaking tubs", "Night sounds and starlight", "Foraged, slow meals"],
    properties: ["Treehouses", "Secluded cabins", "Rainforest pavilions"],
    prototype: { "landscape:forest": 3, "material:timber": 3, "atmosphere:intimate": 2, "atmosphere:serene": 1, "space:enclosed": 2, "motive:restore": 2, "motive:adventure": 1, "stay:cabin": 3, "language:vernacular": 1 },
  },
  {
    id: "terracotta-wanderer",
    name: "The Terracotta Wanderer",
    tagline: "Warm walls, long afternoons.",
    description: "You love architecture that was shaped by climate and by hand: lime-washed walls, shaded arches, doors that open straight onto the day. Your best trips smell of sun-warmed plaster.",
    hero: "archway",
    gallery: ["plasterWall", "whitewashTerrace", "archDoor"],
    atmospheres: ["Sun-warmed", "Unhurried", "Textured"],
    experiences: ["Village markets", "Long lunches in the shade", "Swimming before breakfast", "Wandering with no map"],
    properties: ["Whitewashed island houses", "Courtyard villas", "Coastal retreats"],
    prototype: { "language:vernacular": 3, "material:earth": 3, "material:stone": 1, "landscape:coast": 2, "landscape:countryside": 1, "atmosphere:convivial": 2, "atmosphere:serene": 1, "space:open": 1, "space:fluid": 1, "motive:explore": 2, "motive:connect": 1, "stay:coastal": 2, "stay:heritage": 1 },
  },
  {
    id: "shadow-sculptor",
    name: "The Shadow Sculptor",
    tagline: "Architecture as an art form.",
    description: "You see buildings as sculpture, with curved concrete, deep overhangs and shadow as a material. You would cross a continent to stand in a courtyard that someone designed with real conviction.",
    hero: "curvedCourt",
    gallery: ["concreteSoffit", "poolCurve", "rockBrutalist"],
    atmospheres: ["Dramatic", "Monumental", "Contemplative"],
    experiences: ["Architecture pilgrimages", "Watching light move across a wall", "Private tours of landmark houses", "Photography at dawn"],
    properties: ["Sculptural villas", "Concrete and stone houses", "Architect-designed landmarks"],
    prototype: { "language:sculptural": 3, "material:concrete": 3, "material:stone": 1, "atmosphere:dramatic": 2, "space:fluid": 3, "motive:inspire": 3, "stay:villa": 2, "landscape:coast": 1 },
  },
  {
    id: "horizon-seeker",
    name: "The Horizon Seeker",
    tagline: "Better at the edge.",
    description: "You are at your best where land runs out: a clifftop, a ridge, a rock in rough water. You want weather, scale and one warm window to come back to.",
    hero: "cliffHouse",
    gallery: ["litWindow", "mountainRidges", "rockBrutalist"],
    atmospheres: ["Windswept", "Elemental", "Cinematic"],
    experiences: ["Storm watching", "Coastal and ridge hikes", "Cold-water swims", "Stargazing far from anywhere"],
    properties: ["Clifftop houses", "Remote coastal lodges", "Mountain-edge villas"],
    prototype: { "landscape:coast": 2, "landscape:mountain": 2, "atmosphere:dramatic": 3, "motive:adventure": 3, "motive:explore": 1, "space:open": 2, "material:stone": 1, "material:concrete": 1, "stay:coastal": 1, "stay:cabin": 1, "atmosphere:intimate": 1 },
  },
  {
    id: "gallery-wanderer",
    name: "The Gallery Wanderer",
    tagline: "Every room should have a point of view.",
    description: "You travel for layered interiors and strong opinions: art on every wall, objects with a past, a city outside the door. You want to leave with ideas as much as photographs.",
    hero: "artRoom",
    gallery: ["chandelier", "fireside", "archDoor"],
    atmospheres: ["Layered", "Lively", "Curious"],
    experiences: ["Gallery and studio visits", "Design-district wandering", "Late dinners in the city", "Antique hunting"],
    properties: ["Design hotels", "Art-filled townhouses", "Collector's apartments"],
    prototype: { "language:eclectic": 3, "atmosphere:vibrant": 3, "atmosphere:intimate": 1, "landscape:city": 3, "motive:inspire": 3, "stay:hotel": 3, "space:enclosed": 1 },
  },
  {
    id: "long-table-host",
    name: "The Long-Table Host",
    tagline: "The best view is the one with everyone in it.",
    description: "Your ideal house has room for everyone and a table that seats them all. Stone terraces, kitchens at the centre, evenings that run long enough to need more candles.",
    hero: "tuscanDusk",
    gallery: ["dinnerTable", "cypressFields", "familyLoft"],
    atmospheres: ["Convivial", "Candlelit", "Generous"],
    experiences: ["Cooking together", "Long lunches that become dinner", "Celebrations and reunions", "Vineyard and market days"],
    properties: ["Stone farmhouses", "Country villas", "Estates with large kitchens"],
    prototype: { "atmosphere:convivial": 3, "motive:connect": 3, "motive:celebrate": 3, "landscape:countryside": 3, "stay:heritage": 2, "stay:villa": 1, "material:stone": 2, "language:vernacular": 1, "space:open": 1, "space:fluid": 2 },
  },
  {
    id: "clear-line-modernist",
    name: "The Clear-Line Modernist",
    tagline: "Precision, framed by landscape.",
    description: "You admire a clean decision: a cantilever that shouldn't work, glass that makes a view, a stair that seems to float. For you, the best architecture frames the landscape rather than competing with it.",
    hero: "cantilever",
    gallery: ["glassFacade", "floatingStair", "mountainPool"],
    atmospheres: ["Crisp", "Luminous", "Composed"],
    experiences: ["Sunrise over a long view", "Infinity-pool evenings", "Design-led dining", "Walks to a viewpoint"],
    properties: ["Glass-and-concrete villas", "Hillside modernist houses", "Contemporary design hotels"],
    prototype: { "language:contemporary": 3, "material:glass": 3, "material:concrete": 1, "space:geometric": 3, "space:open": 2, "atmosphere:serene": 1, "atmosphere:vibrant": 1, "landscape:mountain": 1, "landscape:city": 1, "stay:villa": 2, "stay:hotel": 1, "motive:inspire": 1 },
  },
  {
    id: "candlelit-romantic",
    name: "The Candlelit Romantic",
    tagline: "Old stone, soft light, one other person.",
    description: "You are moved by buildings that have been loved for a long time: thick walls, worn thresholds, a fire in the hearth. You want intimacy and history in the same room.",
    hero: "olivePool",
    gallery: ["stoneWall", "fireside", "seaBedroom"],
    atmospheres: ["Intimate", "Golden", "Storied"],
    experiences: ["Dinner for two by firelight", "Walks through old villages", "Sunset swims", "Letters, wine, slow evenings"],
    properties: ["Restored heritage houses", "Stone villas by the sea", "Historic country retreats"],
    prototype: { "language:historic": 3, "material:stone": 3, "atmosphere:intimate": 3, "motive:restore": 1, "motive:connect": 1, "motive:explore": 1, "landscape:countryside": 2, "stay:heritage": 3, "space:enclosed": 2, "atmosphere:convivial": 1 },
  },
];

export const profileById = (id: string) => profiles.find((p) => p.id === id);
