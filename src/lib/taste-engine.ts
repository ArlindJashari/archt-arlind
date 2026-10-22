import { profiles, type TasteProfile } from "@/data/taste/profiles";
import { questions, type QuizQuestion } from "@/data/taste/questions";
import { allTraits, dimensionKeys, dimensions, splitTrait, type Dimension, type TraitKey, type TraitVector, type TraitWeights } from "@/data/taste/traits";

/** questionId -> chosen option ids */
export type Answers = Record<string, string[]>;

/** A secondary influence is reported when its affinity is at least this share of the primary's. */
export const SECONDARY_RATIO = 0.85;

export interface ProfileScore {
  profile: TasteProfile;
  /** Cosine similarity between the person's trait vector and the profile prototype, 0 to 1. */
  affinity: number;
}

export interface DominantTrait {
  dimension: Dimension;
  trait: TraitKey;
  /** Share of that dimension's total weight, 0 to 1. */
  share: number;
  /** How strongly the dimension showed up in the answers overall, 0 to 1 (max across dimensions = 1). */
  strength: number;
}

export interface TasteResult {
  primary: TasteProfile;
  secondary?: TasteProfile;
  ranking: ProfileScore[];
  /** The durable record: every trait with its accumulated weight. Future property matching reads this. */
  vector: TraitVector;
  dominant: DominantTrait[];
}

const dot = (a: TraitWeights, b: TraitWeights) => allTraits.reduce((sum, t) => sum + (a[t] ?? 0) * (b[t] ?? 0), 0);
const norm = (a: TraitWeights) => Math.sqrt(dot(a, a));

/** Sum the weights of every chosen option. Each question carries equal influence: picks within a question share its weight. */
export const buildVector = (answers: Answers, qs: QuizQuestion[] = questions): TraitVector => {
  const vector: TraitVector = {};
  for (const q of qs) {
    const picked = (answers[q.id] ?? []).filter((id) => q.options.some((o) => o.id === id)).slice(0, q.max);
    if (!picked.length) continue;
    for (const id of picked) {
      const option = q.options.find((o) => o.id === id)!;
      for (const [trait, weight] of Object.entries(option.weights) as [TraitKey, number][]) {
        vector[trait] = (vector[trait] ?? 0) + weight / picked.length;
      }
    }
  }
  return vector;
};

export const scoreProfiles = (vector: TraitVector, list: TasteProfile[] = profiles): ProfileScore[] => {
  const n = norm(vector);
  return list
    .map((profile) => {
      const d = norm(profile.prototype);
      return { profile, affinity: n === 0 || d === 0 ? 0 : dot(vector, profile.prototype) / (n * d) };
    })
    .sort((a, b) => b.affinity - a.affinity || a.profile.id.localeCompare(b.profile.id));
};

/** The strongest value in each dimension, ordered by how much that dimension showed up in the answers. */
export const dominantTraits = (vector: TraitVector): DominantTrait[] => {
  const totals = dimensionKeys.map((d) => dimensions[d].values.reduce((s, v) => s + (vector[`${d}:${v}` as TraitKey] ?? 0), 0));
  const maxTotal = Math.max(...totals, 1);
  const out: DominantTrait[] = [];
  dimensionKeys.forEach((dimension, i) => {
    if (totals[i] === 0) return;
    const best = (dimensions[dimension].values as readonly string[])
      .map((v) => `${dimension}:${v}` as TraitKey)
      .sort((a, b) => (vector[b] ?? 0) - (vector[a] ?? 0))[0];
    out.push({ dimension, trait: best, share: (vector[best] ?? 0) / totals[i], strength: totals[i] / maxTotal });
  });
  return out.sort((a, b) => b.share * b.strength - a.share * a.strength);
};

export const resolveResult = (answers: Answers): TasteResult => {
  const vector = buildVector(answers);
  const ranking = scoreProfiles(vector);
  const [first, second] = ranking;
  return {
    primary: first.profile,
    secondary: second && first.affinity > 0 && second.affinity / first.affinity >= SECONDARY_RATIO ? second.profile : undefined,
    ranking,
    vector,
    dominant: dominantTraits(vector),
  };
};

/** Which of a person's strongest traits line up with a profile: the "why you got this" evidence. */
export const evidenceFor = (vector: TraitVector, profile: TasteProfile, limit = 4): TraitKey[] =>
  (Object.keys(profile.prototype) as TraitKey[])
    .filter((t) => (vector[t] ?? 0) > 0)
    .sort((a, b) => (vector[b] ?? 0) * (profile.prototype[b] ?? 0) - (vector[a] ?? 0) * (profile.prototype[a] ?? 0))
    .slice(0, limit);

export const isComplete = (answers: Answers, qs: QuizQuestion[] = questions) => qs.every((q) => (answers[q.id]?.length ?? 0) > 0);

export const traitDimension = (t: TraitKey) => splitTrait(t).dimension;
