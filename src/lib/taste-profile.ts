import { choiceFor, dimensionOrder, dimensionValues, questionFor, type DimensionId, type DimensionValue } from "@/data/taste/quiz";

/**
 * A guest's Taste Profile: their answers to the seven questions, one field per dimension, in the shape the
 * property matching will read. Questions with two answers are arrays, questions with one are a single value;
 * a skipped (or not yet answered) question is an empty array or null. Values are the slugs of `quiz.ts`.
 *
 *   {
 *     version: 1,
 *     environment: ["sea", "mountains"], architecture: ["minimalist"], interior: [],
 *     atmosphere: "quiet-secluded", purpose: ["relaxation", "wellness"], stay: ["private-villa"],
 *     feature: "views", skipped: ["interior"], createdAt, updatedAt, completedAt
 *   }
 *
 * It is kept in this browser for now (load, save, update, clear below); the same object is what a backend
 * would store per guest.
 */

export interface TasteProfile {
  version: 1;
  environment: DimensionValue<"environment">[];
  architecture: DimensionValue<"architecture">[];
  interior: DimensionValue<"interior">[];
  atmosphere: DimensionValue<"atmosphere"> | null;
  purpose: DimensionValue<"purpose">[];
  stay: DimensionValue<"stay">[];
  feature: DimensionValue<"feature"> | null;
  /** The questions the guest chose to skip (rather than never reached). */
  skipped: DimensionId[];
  createdAt: string;
  updatedAt: string;
  /** Set when the guest reaches the end; null while the quiz is in progress. */
  completedAt: string | null;
}

const single = (d: DimensionId) => questionFor(d).max === 1;

export const emptyProfile = (now = new Date()): TasteProfile => ({
  version: 1,
  environment: [],
  architecture: [],
  interior: [],
  atmosphere: null,
  purpose: [],
  stay: [],
  feature: null,
  skipped: [],
  createdAt: now.toISOString(),
  updatedAt: now.toISOString(),
  completedAt: null,
});

/** A dimension's answers as a list, whether it holds one value or several. */
export const answersOf = (p: TasteProfile, d: DimensionId): string[] => {
  const v = p[d] as string | string[] | null;
  return Array.isArray(v) ? v : v ? [v] : [];
};

export type Toggle = { next: string[]; blocked: boolean };

/**
 * Tapping a choice. Tapping a chosen one deselects it. On a one-answer question another choice replaces it;
 * on a two-answer question a third is refused (`blocked`), so the guest removes one first.
 */
export const toggleChoice = (current: string[], value: string, max: 1 | 2): Toggle => {
  if (current.includes(value)) return { next: current.filter((v) => v !== value), blocked: false };
  if (max === 1) return { next: [value], blocked: false };
  if (current.length >= max) return { next: current, blocked: true };
  return { next: [...current, value], blocked: false };
};

/** The profile with a dimension's answers set (in its own shape), its skip mark cleared once answered. */
export const withAnswers = (p: TasteProfile, d: DimensionId, values: string[], now = new Date()): TasteProfile => ({
  ...p,
  [d]: single(d) ? (values[0] ?? null) : values,
  skipped: values.length ? p.skipped.filter((s) => s !== d) : p.skipped,
  updatedAt: now.toISOString(),
});

/** The profile with a dimension skipped: emptied, and marked as skipped. */
export const withSkipped = (p: TasteProfile, d: DimensionId, now = new Date()): TasteProfile => ({
  ...withAnswers(p, d, [], now),
  skipped: p.skipped.includes(d) ? p.skipped : [...p.skipped, d],
});

export const answeredCount = (p: TasteProfile) => dimensionOrder.filter((d) => answersOf(p, d).length > 0).length;

/**
 * Reads a stored profile back, keeping only values the quiz knows (an old or edited copy can never smuggle in
 * a value the matching does not expect, or two answers where one is allowed).
 */
export const parseProfile = (raw: unknown): TasteProfile | null => {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (r.version !== 1) return null;
  const base = emptyProfile();
  let p: TasteProfile = {
    ...base,
    createdAt: typeof r.createdAt === "string" ? r.createdAt : base.createdAt,
    completedAt: typeof r.completedAt === "string" ? r.completedAt : null,
    skipped: Array.isArray(r.skipped) ? dimensionOrder.filter((d) => (r.skipped as unknown[]).includes(d)) : [],
  };
  for (const d of dimensionOrder) {
    const given = Array.isArray(r[d]) ? (r[d] as unknown[]) : r[d] == null ? [] : [r[d]];
    const known = [...new Set(given.filter((v): v is string => typeof v === "string" && (dimensionValues[d] as readonly string[]).includes(v)))];
    p = { ...withAnswers(p, d, known.slice(0, questionFor(d).max)), skipped: p.skipped };
  }
  return { ...p, updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : p.updatedAt };
};

// The description ---------------------------------------------------------------------------------

// How each answer reads inside a sentence.
const phrase: Record<string, string> = {
  sea: "the sea",
  mountains: "the mountains",
  countryside: "the countryside",
  city: "the city",
  minimalist: "minimalist",
  traditional: "traditional",
  contemporary: "contemporary",
  organic: "organic",
  "warm-natural": "warm, natural",
  rustic: "rustic",
  "modern-refined": "modern, refined",
  eclectic: "eclectic",
  "quiet-secluded": "quiet and secluded",
  "social-lively": "social and lively",
  romantic: "romantic",
  adventurous: "adventurous",
  relaxation: "to relax",
  exploration: "to explore",
  wellness: "for wellness",
  adventure: "for adventure",
  "private-villa": "a private villa",
  "boutique-hotel": "a boutique hotel",
  "cabin-chalet": "a cabin or chalet",
  "architectural-stay": "a unique architectural stay",
  "private-pool": "a private pool",
  "spa-wellness": "a spa",
  views: "an exceptional view",
  architecture: "beautiful architecture",
};

const and = (items: string[]) => (items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
const words = (p: TasteProfile, d: DimensionId) => answersOf(p, d).map((v) => phrase[v] ?? v);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * A short description written from the guest's own answers, not a fixed type: each sentence appears only when
 * its questions were answered, and says exactly what was chosen.
 */
export const describeProfile = (p: TasteProfile): string => {
  const sentences: string[] = [];

  const place = words(p, "environment");
  const arch = words(p, "architecture");
  const interior = words(p, "interior");
  const drawn = [place.length && and(place), arch.length && `${and(arch)} architecture`].filter(Boolean) as string[];
  if (drawn.length) sentences.push(`You are drawn to ${drawn.join(", and to ")}${interior.length ? `, with ${and(interior)} interiors` : ""}.`);
  else if (interior.length) sentences.push(`You are drawn to ${and(interior)} interiors.`);

  const mood = words(p, "atmosphere")[0];
  const why = words(p, "purpose");
  if (mood && why.length) sentences.push(`You like a stay that feels ${mood}, and you travel ${and(why)}.`);
  else if (mood) sentences.push(`You like a stay that feels ${mood}.`);
  else if (why.length) sentences.push(`You travel ${and(why)}.`);

  const stay = words(p, "stay");
  const feature = words(p, "feature")[0];
  const suits = stay.length > 1 ? "suit" : "suits";
  if (stay.length && feature) sentences.push(`${capital(and(stay))} ${suits} you best, and ${feature} matters most.`);
  else if (stay.length) sentences.push(`${capital(and(stay))} ${suits} you best.`);
  else if (feature) sentences.push(`What matters most is ${feature}.`);

  return sentences.join(" ") || "You skipped every question, so there is nothing to read yet. Take the quiz again and choose what draws you.";
};

/** The chosen answers as labels ("By the sea", "Minimalist"), in question order: for chips and summaries. */
export const chosenLabels = (p: TasteProfile) => dimensionOrder.flatMap((d) => answersOf(p, d).map((v) => choiceFor(d, v)?.label ?? v));

// Storage --------------------------------------------------------------------------------------------

const PROFILE_KEY = "archtaste:taste-profile";
const DRAFT_KEY = "archtaste:taste-quiz-draft";

// localStorage can be missing or blocked (private mode): the quiz keeps working, just without memory.
const read = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* not remembered */
  }
};
const remove = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* nothing to remove */
  }
};

/** The guest's finished profile: what the results show and what matching will read. */
export const loadTasteProfile = (): TasteProfile | null => {
  const p = parseProfile(read(PROFILE_KEY));
  return p?.completedAt ? p : null;
};
export const saveTasteProfile = (p: TasteProfile) => write(PROFILE_KEY, p);
/** Change part of the stored profile (an answer edited from the results, say). */
export const updateTasteProfile = (patch: Partial<Omit<TasteProfile, "version" | "createdAt">>) => {
  const next = parseProfile({ ...(loadTasteProfile() ?? emptyProfile()), ...patch, updatedAt: new Date().toISOString() })!;
  saveTasteProfile(next);
  return next;
};
export const clearTasteProfile = () => remove(PROFILE_KEY);

/**
 * The quiz in progress, kept apart from the finished profile: starting again never wipes a profile until the
 * new answers are finished, and a reload carries on at the same question with the same answers.
 */
export interface QuizDraft {
  profile: TasteProfile;
  step: number;
  /** Changing a finished profile (opened from the results). */
  editing: boolean;
}
export const loadQuizDraft = (): QuizDraft | null => {
  const raw = read(DRAFT_KEY) as Partial<QuizDraft> | null;
  const profile = parseProfile(raw?.profile);
  if (!raw || !profile) return null;
  const step = Number(raw.step);
  return { profile, step: Number.isInteger(step) && step >= 0 && step < dimensionOrder.length ? step : 0, editing: !!raw.editing };
};
export const saveQuizDraft = (d: QuizDraft) => write(DRAFT_KEY, d);
export const clearQuizDraft = () => remove(DRAFT_KEY);

/** Finish the quiz: the draft becomes the profile. */
export const completeProfile = (p: TasteProfile, now = new Date()): TasteProfile => {
  const done = { ...p, completedAt: now.toISOString(), updatedAt: now.toISOString() };
  saveTasteProfile(done);
  clearQuizDraft();
  return done;
};
