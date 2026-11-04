import type { PhotoId } from "./imagery";

/**
 * The Taste Quiz: seven short questions, one per dimension of a guest's taste, answered with photographs.
 * Every answer is stored by its value (a stable slug, never the wording on screen), so a profile can be
 * matched against the property database later and the copy can change without breaking stored profiles.
 *
 * To change a photograph, change `photo` (a slot in `imagery.ts`). To add an option, add it here and to the
 * dimension's value list below; the profile type follows.
 */

export const dimensionValues = {
  environment: ["sea", "mountains", "countryside", "city"],
  architecture: ["minimalist", "traditional", "contemporary", "organic"],
  interior: ["warm-natural", "rustic", "modern-refined", "eclectic"],
  atmosphere: ["quiet-secluded", "social-lively", "romantic", "adventurous"],
  purpose: ["relaxation", "exploration", "wellness", "adventure"],
  stay: ["private-villa", "boutique-hotel", "cabin-chalet", "architectural-stay"],
  feature: ["private-pool", "spa-wellness", "views", "architecture"],
} as const;

export type DimensionId = keyof typeof dimensionValues;
export type DimensionValue<D extends DimensionId> = (typeof dimensionValues)[D][number];
export type AnyValue = DimensionValue<DimensionId>;

/** The order the questions are asked in. */
export const dimensionOrder: DimensionId[] = ["environment", "architecture", "interior", "atmosphere", "purpose", "stay", "feature"];

export interface QuizChoice<D extends DimensionId = DimensionId> {
  value: DimensionValue<D>;
  /** What the photograph is labelled with. */
  label: string;
  photo: PhotoId;
}

export interface TasteQuestion<D extends DimensionId = DimensionId> {
  dimension: D;
  /** The dimension's name, on the progress and the results. */
  name: string;
  prompt: string;
  /** 1: exactly one answer (choosing another replaces it). 2: up to two. */
  max: 1 | 2;
  choices: QuizChoice<D>[];
}

const q = <D extends DimensionId>(question: TasteQuestion<D>) => question;

export const tasteQuestions = [
  q({
    dimension: "environment",
    name: "Environment",
    prompt: "Where would you rather stay?",
    max: 2,
    choices: [
      { value: "sea", label: "By the sea", photo: "seaHorizon" },
      { value: "mountains", label: "In the mountains", photo: "mountainRidges" },
      { value: "countryside", label: "In the countryside", photo: "cypressFields" },
      { value: "city", label: "In a city", photo: "cityLife" },
    ],
  }),
  q({
    dimension: "architecture",
    name: "Architecture",
    prompt: "Which architectural styles do you prefer?",
    max: 2,
    choices: [
      { value: "minimalist", label: "Minimalist", photo: "shojiWindow" },
      { value: "traditional", label: "Traditional", photo: "tuscanDusk" },
      { value: "contemporary", label: "Contemporary", photo: "rockBrutalist" },
      { value: "organic", label: "Organic", photo: "curvedCourt" },
    ],
  }),
  q({
    dimension: "interior",
    name: "Interior",
    prompt: "Which interior styles attract you most?",
    max: 2,
    choices: [
      { value: "warm-natural", label: "Warm and natural", photo: "zenRoom" },
      { value: "rustic", label: "Rustic", photo: "fireside" },
      { value: "modern-refined", label: "Modern and refined", photo: "familyLoft" },
      { value: "eclectic", label: "Eclectic", photo: "artRoom" },
    ],
  }),
  q({
    dimension: "atmosphere",
    name: "Atmosphere",
    prompt: "Which atmosphere do you prefer?",
    max: 1,
    choices: [
      { value: "quiet-secluded", label: "Quiet and secluded", photo: "desertNight" },
      { value: "social-lively", label: "Social and lively", photo: "rivieraPool" },
      { value: "romantic", label: "Romantic", photo: "dinnerTable" },
      { value: "adventurous", label: "Adventurous", photo: "safariTent" },
    ],
  }),
  q({
    dimension: "purpose",
    name: "Travel purpose",
    prompt: "What is the main purpose of your trip?",
    max: 2,
    choices: [
      { value: "relaxation", label: "Relaxation", photo: "slowAfternoon" },
      { value: "exploration", label: "Exploration", photo: "archway" },
      { value: "wellness", label: "Wellness", photo: "gardenLounge" },
      { value: "adventure", label: "Adventure", photo: "jungleDeck" },
    ],
  }),
  q({
    dimension: "stay",
    name: "Accommodation",
    prompt: "Which type of stay interests you most?",
    max: 2,
    choices: [
      { value: "private-villa", label: "Private villa", photo: "olivePool" },
      { value: "boutique-hotel", label: "Boutique hotel", photo: "whitewashTerrace" },
      { value: "cabin-chalet", label: "Cabin or chalet", photo: "treehouse" },
      { value: "architectural-stay", label: "Unique architectural stay", photo: "cantilever" },
    ],
  }),
  q({
    dimension: "feature",
    name: "Property feature",
    prompt: "Which feature matters most to you?",
    max: 1,
    choices: [
      { value: "private-pool", label: "Private pool", photo: "aerialPool" },
      { value: "spa-wellness", label: "Spa and wellness", photo: "rockPool" },
      { value: "views", label: "Exceptional views", photo: "mountainPool" },
      { value: "architecture", label: "Beautiful architecture", photo: "floatingStair" },
    ],
  }),
] as const satisfies readonly TasteQuestion[];

export const questionFor = (d: DimensionId): TasteQuestion => tasteQuestions.find((x) => x.dimension === d)!;

export const choiceFor = (d: DimensionId, value: string): QuizChoice | undefined => (questionFor(d).choices as readonly QuizChoice[]).find((c) => c.value === value);
