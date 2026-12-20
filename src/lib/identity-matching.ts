import { identities, type SpatialIdentity } from "@/data/taste/identities";
import { profiles, type TasteProfile } from "@/data/taste/profiles";
import { villas, type Villa } from "@/data/villas";
import type { TasteResult } from "@/lib/taste-engine";
import type { TraitKey, TraitVector } from "@/data/taste/traits";

export interface IdentityResolution {
  primary: SpatialIdentity;
  secondary?: SpatialIdentity;
  primaryProfile: TasteProfile;
  secondaryProfile?: TasteProfile;
  affinity: number;
}

export interface IdentityAxis {
  id: string;
  label: string;
  low: string;
  high: string;
  score: number;
}

const sourceProfile = (identity: SpatialIdentity, result: TasteResult) =>
  result.ranking.find((entry) => identity.profileIds.includes(entry.profile.id))?.profile ??
  profiles.find((profile) => identity.profileIds.includes(profile.id))!;

export const identityProfile = (identity: SpatialIdentity, result: TasteResult): TasteProfile => {
  const source = sourceProfile(identity, result);
  return {
    ...source,
    id: identity.id,
    name: identity.name,
    tagline: identity.tagline,
    description: identity.description,
    hero: identity.hero,
    gallery: identity.gallery,
  };
};

export const resolveIdentity = (result: TasteResult): IdentityResolution => {
  const ranked = identities
    .map((identity) => {
      const best = result.ranking
        .filter((entry) => identity.profileIds.includes(entry.profile.id))
        .sort((a, b) => b.affinity - a.affinity)[0];
      return { identity, affinity: best?.affinity ?? 0, profile: best?.profile };
    })
    .sort((a, b) => b.affinity - a.affinity || a.identity.id.localeCompare(b.identity.id));

  const first = ranked[0];
  const second = ranked.slice(1).find((entry) => first.affinity > 0 && entry.affinity / first.affinity >= 0.82);
  return {
    primary: first.identity,
    secondary: second?.identity,
    primaryProfile: identityProfile(first.identity, result),
    secondaryProfile: second ? identityProfile(second.identity, result) : undefined,
    affinity: first.affinity,
  };
};

const amount = (vector: TraitVector, keys: string[]) =>
  keys.reduce((sum, key) => sum + (vector[key as TraitKey] ?? 0), 0);

const axis = (id: string, label: string, low: string, high: string, lowKeys: string[], highKeys: string[], vector: TraitVector): IdentityAxis => {
  const a = amount(vector, lowKeys);
  const b = amount(vector, highKeys);
  return { id, label, low, high, score: a + b === 0 ? 50 : Math.round((b / (a + b)) * 100) };
};

/**
 * Four visitor-facing axes translate affective valence/arousal/control into spatial language.
 * Place relationship adds place-attachment and novelty-seeking signals. The weights are authored
 * product hypotheses, not a validated PAD, sensation-seeking or place-attachment instrument.
 */
export const identityAxes = (vector: TraitVector): IdentityAxis[] => [
  // PAD arousal, with sensation-seeking signals in adventure and stimulation.
  axis("arousal", "Energy", "Stillness", "Stimulation",
    ["atmosphere:serene", "motive:restore"],
    ["atmosphere:dramatic", "atmosphere:vibrant", "motive:adventure", "motive:celebrate"], vector),
  // PAD pleasure translated into the emotional register a guest seeks from a place.
  axis("pleasure", "Emotional tone", "Restorative", "Expressive",
    ["atmosphere:serene", "motive:restore"],
    ["atmosphere:convivial", "atmosphere:vibrant", "motive:celebrate", "motive:inspire"], vector),
  // PAD dominance/control translated into a feeling of shelter versus spatial agency.
  axis("dominance", "Spatial feeling", "Sheltered", "Expansive",
    ["space:enclosed"],
    ["space:open", "space:fluid", "space:geometric"], vector),
  // Place attachment (rootedness) versus novelty/exploration (sensation-seeking).
  axis("place", "Place relationship", "Rooted", "Exploratory",
    ["language:historic", "language:vernacular", "material:earth", "material:stone", "landscape:countryside"],
    ["language:contemporary", "language:eclectic", "language:sculptural", "material:glass", "material:concrete", "landscape:city", "motive:explore", "motive:inspire"], vector),
];

const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, " ");
export interface PromptIdentityGuess {
  identity: SpatialIdentity;
  confidence: number;
  fallback: boolean;
  scores: { id: string; score: number }[];
}

/** A transparent first-pass reading of natural language; no filter chips and no external AI dependency. */
export const guessIdentityFromPrompt = (prompt: string): PromptIdentityGuess => {
  const line = " " + normalize(prompt).replace(/\s+/g, " ").trim() + " ";
  const scored = identities.map((identity) => {
    const score = identity.promptTerms.reduce((sum, term) => {
      const needle = " " + normalize(term) + " ";
      return sum + (line.includes(needle) ? (term.includes(" ") ? 2 : 1) : 0);
    }, 0);
    return { id: identity.id, score, identity };
  }).sort((a, b) => b.score - a.score || a.identity.id.localeCompare(b.identity.id));
  const best = scored[0];
  const total = scored.reduce((sum, item) => sum + item.score, 0);
  const fallback = best.score === 0;
  const identity = fallback ? identities[0] : best.identity;
  return {
    identity,
    confidence: fallback ? 0.18 : Math.min(0.96, 0.45 + best.score / Math.max(1, total) * 0.5),
    fallback,
    scores: scored.map(({ id, score }) => ({ id, score })),
  };
};

const words = (text: string) => normalize(text).split(/\s+/).filter((word) => word.length > 3);
const villaText = (villa: Villa) => normalize([
  villa.name, villa.location, villa.country, villa.archetype, villa.secondaryArchetype ?? "",
  villa.atmosphere.join(" "), villa.experienceTags.join(" "), villa.materials.join(" "),
  villa.bestFor, villa.matchTag, villa.shortDescription, villa.longStory, villa.feelsLike,
].join(" "));

export interface VillaMatch {
  villa: Villa;
  score: number;
  reason: string;
}

export const whyThisVilla = (villa: Villa, identity: SpatialIdentity): string => {
  const features = [
    villa.materials[0] ? villa.materials[0].toLowerCase() + " architecture" : "",
    villa.atmosphere[0] ? "a " + villa.atmosphere[0].toLowerCase() + " atmosphere" : "",
  ].filter(Boolean);
  const details = features.length ? features.join(" and ") : villa.matchTag.toLowerCase();
  if (villa.archetype === identity.archetype) {
    return "The way this house brings together " + details + " is a clear expression of your " + identity.name + " identity.";
  }
  if (villa.secondaryArchetype === identity.archetype) {
    return "The way this house brings together " + details + " offers a close variation on your " + identity.name + " identity.";
  }
  return "The way this house brings together " + details + " offers a complementary expression of the atmosphere you are drawn to in " + identity.name + ".";
};

export const promptConstraints = (prompt: string): { guests?: number; when?: string } => {
  const guestMatch =
    prompt.match(/\b(?:for|with|party of|group of|we are|there are)\s+(\d{1,2})\s*(?:guests|people|adults|friends|of us)?\b/i) ??
    prompt.match(/\b(\d{1,2})\s+(?:guests|people|adults|friends)\b/i);
  const dateMatch = prompt.match(/\b(20\d{2}-[01]\d-[0-3]\d)\b/);
  const guests = guestMatch ? Number(guestMatch[1]) : undefined;
  const candidateDate = dateMatch?.[1];
  const parsedDate = candidateDate ? new Date(candidateDate + "T00:00:00.000Z") : undefined;
  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === candidateDate;
  return {
    guests: guests && guests > 0 && guests <= 40 ? guests : undefined,
    when: validDate ? candidateDate : undefined,
  };
};

/** Ranks homes by identity first, then by the actual architectural and atmospheric details in their records. */
export const rankVillasForIdentity = (
  identity: SpatialIdentity,
  pool: Villa[] = villas,
  options: { prompt?: string; guests?: number; limit?: number } = {},
): VillaMatch[] => {
  const promptWords = [...new Set(words(options.prompt ?? ""))];
  const capacityPool = options.guests ? pool.filter((villa) => villa.guests >= options.guests!) : pool;
  return capacityPool
    .map((villa, index) => {
      const text = villaText(villa);
      const archetype = villa.archetype === identity.archetype ? 12 : villa.secondaryArchetype === identity.archetype ? 6 : 0;
      const identityTerms = identity.promptTerms.reduce((sum, term) => sum + (text.includes(" " + normalize(term) + " ") ? 0.7 : 0), 0);
      const promptScore = promptWords.reduce((sum, word) => sum + (text.includes(" " + word + " ") ? 1.4 : 0), 0);
      return { villa, index, score: archetype + identityTerms + promptScore };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, options.limit ?? 5)
    .map(({ villa, score }) => ({ villa, score, reason: whyThisVilla(villa, identity) }));
};

export const identityForVilla = (villa: Villa) =>
  identities.find((identity) => villa.archetype === identity.archetype || villa.secondaryArchetype === identity.archetype);
