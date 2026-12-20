import type { PhotoId } from "./imagery";
import type { TasteArchetype } from "@/data/villas";

/**
 * The eight public spatial identities. The quiz's nine detailed scoring profiles remain
 * the evidence layer; these eight are the simpler, consistent language used across the site.
 */
export interface SpatialIdentity {
  id: string;
  name: string;
  archetype: TasteArchetype;
  profileIds: string[];
  tagline: string;
  description: string;
  insight: string;
  hero: PhotoId;
  gallery: [PhotoId, PhotoId, PhotoId];
  promptTerms: string[];
}

export const identities: SpatialIdentity[] = [
  {
    id: "minimal-zen",
    name: "Minimal Zen",
    archetype: "Minimal Zen",
    profileIds: ["quiet-purist"],
    tagline: "Calm is the luxury.",
    description: "You notice what a room leaves out. Light, proportion and honest materials give you room to think, and a stay feels right when nothing is competing for your attention.",
    insight: "You may not be looking for less because you lack appetite. You are looking for the few things that matter, given enough space to be felt.",
    hero: "zenRoom",
    gallery: ["timberCeiling", "shojiWindow", "bedLinen"],
    promptTerms: ["quiet", "silence", "calm", "still", "minimal", "simple", "slow", "rest", "timber", "light", "uncluttered", "retreat", "zen"],
  },
  {
    id: "mediterranean-soul",
    name: "Mediterranean Soul",
    archetype: "Mediterranean Soul",
    profileIds: ["terracotta-wanderer", "candlelit-romantic"],
    tagline: "Warm walls, long afternoons.",
    description: "You are drawn to places shaped by sun, time and human hands. Stone, plaster, shaded thresholds and rooms that open onto the day make a place feel lived in rather than staged.",
    insight: "For you, atmosphere is not decoration. It is the memory of warmth in a wall, a table that keeps people close and an unhurried relationship with the landscape.",
    hero: "archway",
    gallery: ["plasterWall", "whitewashTerrace", "archDoor"],
    promptTerms: ["sea", "coast", "mediterranean", "stone", "warm", "sun", "terracotta", "italy", "italian", "greece", "greek", "tuscany", "tuscan", "provence", "olive", "courtyard", "heritage", "plaster", "sunlit"],
  },
  {
    id: "modern-statement",
    name: "Modern Statement",
    archetype: "Modern Statement",
    profileIds: ["clear-line-modernist"],
    tagline: "Precision, framed by landscape.",
    description: "You are moved by a clear architectural decision: a line, a cantilever, a plane of glass or a view framed with conviction. The building should have a point of view without overpowering its setting.",
    insight: "You do not simply want something new. You want to understand why each line is there, and how the architecture changes the way you see what surrounds it.",
    hero: "cantilever",
    gallery: ["glassFacade", "floatingStair", "mountainPool"],
    promptTerms: ["modern", "modernist", "contemporary", "glass", "geometry", "geometric", "clean", "architect", "architecture", "design", "cantilever", "precision"],
  },
  {
    id: "nature-immersion",
    name: "Nature Immersion",
    archetype: "Nature Immersion",
    profileIds: ["canopy-dweller"],
    tagline: "Home is wherever the trees are.",
    description: "You want the boundary between inside and outside to soften. Timber, leaves, weather and natural rhythms are not a backdrop; they are part of how you want to live while away.",
    insight: "A good view is not enough. You want to feel sheltered by the landscape, hear it changing and move through the day at its pace.",
    hero: "treehouse",
    gallery: ["forestCanopy", "jungleDeck", "timberCeiling"],
    promptTerms: ["forest", "trees", "woods", "mountain", "mountains", "lake", "nature", "green", "canopy", "wild", "cabin", "chalet", "timber", "outdoors"],
  },
  {
    id: "sculptural-escape",
    name: "Sculptural Escape",
    archetype: "Sculptural Escape",
    profileIds: ["shadow-sculptor"],
    tagline: "Architecture as an art form.",
    description: "You see a house as a work of art you can inhabit. Sculptural volumes, raw materials, deep shadow and unexpected spatial sequences give a stay its meaning.",
    insight: "You are not chasing spectacle for its own sake. You are drawn to a strong idea made tangible, and to the feeling of discovering it slowly from room to room.",
    hero: "curvedCourt",
    gallery: ["concreteSoffit", "poolCurve", "rockBrutalist"],
    promptTerms: ["concrete", "brutalist", "sculpture", "sculptural", "bold", "dramatic", "raw", "shadow", "curved", "art", "architecture"],
  },
  {
    id: "art-house-living",
    name: "Art House Living",
    archetype: "Art House Living",
    profileIds: ["gallery-wanderer"],
    tagline: "Every room should have a point of view.",
    description: "You travel for character and creative energy: art, collected objects, layered interiors and places with a story beyond their address. The unexpected detail is often what stays with you.",
    insight: "You want a house to give you ideas. Its objects, rooms and surroundings should feel individual, like a life gathered over time rather than a look applied all at once.",
    hero: "artRoom",
    gallery: ["chandelier", "fireside", "archDoor"],
    promptTerms: ["gallery", "art", "collection", "eclectic", "culture", "city", "creative", "objects", "layered", "design", "studio"],
  },
  {
    id: "family-sanctuary",
    name: "Family Sanctuary",
    archetype: "Family Sanctuary",
    profileIds: ["long-table-host"],
    tagline: "The best view is the one with everyone in it.",
    description: "You are drawn to generous places that make being together effortless. Shared rooms, welcoming materials and the feeling that there is always room for one more person matter more than formality.",
    insight: "The house is part of the gathering. You want spaces that invite people to cook, talk, play and stay at the table long after the meal has ended.",
    hero: "tuscanDusk",
    gallery: ["dinnerTable", "cypressFields", "familyLoft"],
    promptTerms: ["family", "kids", "children", "friends", "group", "together", "table", "gathering", "celebrate", "hosting", "generous", "farmhouse"],
  },
  {
    id: "secluded-luxury",
    name: "Secluded Luxury",
    archetype: "Secluded Luxury",
    profileIds: ["horizon-seeker"],
    tagline: "Better at the edge.",
    description: "You are restored by distance, scale and a sense of being away from the ordinary. A dramatic edge, a remote setting and a house that offers shelter without closing the world out feel especially compelling.",
    insight: "Privacy is not just the absence of other people. It is the freedom to set your own rhythm, with the landscape and weather becoming the company you choose.",
    hero: "cliffHouse",
    gallery: ["litWindow", "mountainRidges", "rockBrutalist"],
    promptTerms: ["private", "secluded", "remote", "alone", "hidden", "escape", "disappear", "edge", "cliff", "horizon", "weather", "privacy"],
  },
];

export const identityById = (id: string) => identities.find((identity) => identity.id === id);
export const identityForProfileId = (profileId: string) =>
  identities.find((identity) => identity.profileIds.includes(profileId));
