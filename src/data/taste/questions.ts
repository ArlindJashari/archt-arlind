import type { PhotoId } from "./imagery";
import type { TraitWeights } from "./traits";

export interface QuizOption {
  id: string;
  photo: PhotoId;
  /** Two to four words. The image does the talking. */
  label: string;
  weights: TraitWeights;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  /** What this question is probing; shown in docs, never to the user. */
  probes: string;
  /** How many options may be chosen. Weights are split evenly across the picks. */
  max: 1 | 2;
  options: QuizOption[];
}

/**
 * Twelve questions, ~2.5 minutes. Questions are phrased as moments ("which door do you walk towards?")
 * rather than labels ("modern or traditional?"), and every option feeds several traits so that no single
 * answer can decide a result.
 */
export const questions: QuizQuestion[] = [
  {
    id: "arrival",
    prompt: "Which place do you walk towards?",
    probes: "First instinct across language, landscape and stay type",
    max: 1,
    options: [
      { id: "cliff", photo: "cliffHouse", label: "The lit window on the cliff", weights: { "atmosphere:dramatic": 2, "landscape:coast": 2, "motive:adventure": 2, "stay:coastal": 1, "atmosphere:intimate": 1 } },
      { id: "farmhouse", photo: "tuscanDusk", label: "The farmhouse at dusk", weights: { "language:historic": 2, "material:stone": 2, "landscape:countryside": 2, "atmosphere:convivial": 2, "stay:heritage": 2 } },
      { id: "treehouse", photo: "treehouse", label: "The house in the trees", weights: { "landscape:forest": 3, "material:timber": 2, "stay:cabin": 3, "atmosphere:intimate": 1 } },
      { id: "cantilever", photo: "cantilever", label: "The concrete cantilever", weights: { "language:contemporary": 3, "material:concrete": 2, "material:glass": 1, "space:geometric": 2, "stay:villa": 2 } },
    ],
  },
  {
    id: "touch",
    prompt: "Which surface would you touch first?",
    probes: "Material preference",
    max: 1,
    options: [
      { id: "stone", photo: "stoneWall", label: "Sun-warmed stone", weights: { "material:stone": 3, "language:historic": 1, "atmosphere:intimate": 1 } },
      { id: "timber", photo: "timberCeiling", label: "Pale timber", weights: { "material:timber": 3, "atmosphere:serene": 1, "language:minimalist": 1 } },
      { id: "concrete", photo: "concreteSoffit", label: "Raw concrete", weights: { "material:concrete": 3, "language:sculptural": 1, "atmosphere:dramatic": 1 } },
      { id: "plaster", photo: "plasterWall", label: "Lime-washed plaster", weights: { "material:earth": 3, "language:vernacular": 2 } },
    ],
  },
  {
    id: "golden-hour",
    prompt: "Where are you at golden hour?",
    probes: "Light, landscape and the pace of an evening",
    max: 1,
    options: [
      { id: "ridge", photo: "mountainPool", label: "Above the mountains", weights: { "space:open": 2, "landscape:mountain": 2, "atmosphere:dramatic": 1, "material:glass": 1, "language:contemporary": 1 } },
      { id: "sea", photo: "seaBedroom", label: "In bed, facing the sea", weights: { "atmosphere:serene": 3, "landscape:coast": 2, "motive:restore": 2, "space:open": 1 } },
      { id: "table", photo: "dinnerTable", label: "At the long table", weights: { "atmosphere:convivial": 3, "motive:connect": 2, "motive:celebrate": 1, "landscape:countryside": 1 } },
      { id: "deck", photo: "jungleDeck", label: "On a deck in the canopy", weights: { "landscape:forest": 2, "material:timber": 2, "atmosphere:serene": 1, "motive:explore": 1, "stay:cabin": 1 } },
    ],
  },
  {
    id: "room",
    prompt: "Which room would you linger in?",
    probes: "Interior character and spatial experience",
    max: 1,
    options: [
      { id: "quiet", photo: "zenRoom", label: "The quiet room", weights: { "language:minimalist": 3, "material:timber": 2, "atmosphere:serene": 2, "space:open": 1 } },
      { id: "collector", photo: "artRoom", label: "The collector's room", weights: { "language:eclectic": 3, "atmosphere:vibrant": 1, "atmosphere:intimate": 1, "motive:inspire": 2, "landscape:city": 2, "stay:hotel": 1 } },
      { id: "loft", photo: "familyLoft", label: "The room that holds everyone", weights: { "space:open": 2, "atmosphere:convivial": 2, "motive:connect": 2, "space:fluid": 1, "stay:villa": 1 } },
      { id: "courtyard", photo: "curvedCourt", label: "The courtyard that curves", weights: { "space:fluid": 3, "language:sculptural": 3, "material:stone": 1, "atmosphere:serene": 1 } },
    ],
  },
  {
    id: "window",
    prompt: "What should the window frame?",
    probes: "Connection to nature",
    max: 1,
    options: [
      { id: "forest", photo: "forestCanopy", label: "Forest canopy", weights: { "landscape:forest": 3, "atmosphere:serene": 1 } },
      { id: "sea", photo: "seaHorizon", label: "An open horizon", weights: { "landscape:coast": 3, "space:open": 1 } },
      { id: "mountains", photo: "mountainRidges", label: "Mountain ridges", weights: { "landscape:mountain": 3, "atmosphere:dramatic": 1 } },
      { id: "fields", photo: "cypressFields", label: "Cypress and fields", weights: { "landscape:countryside": 3, "language:vernacular": 1 } },
    ],
  },
  {
    id: "shape",
    prompt: "Which shape of space feels right?",
    probes: "Spatial experience: fluid, geometric, open, enclosed",
    max: 1,
    options: [
      { id: "curve", photo: "poolCurve", label: "One that flows", weights: { "space:fluid": 3, "language:sculptural": 2, "motive:inspire": 1 } },
      { id: "geometry", photo: "floatingStair", label: "One that is drawn", weights: { "space:geometric": 3, "language:contemporary": 1 } },
      { id: "terrace", photo: "whitewashTerrace", label: "One that is open", weights: { "space:open": 3, "landscape:coast": 1, "language:vernacular": 1, "material:earth": 1 } },
      { id: "nook", photo: "fireside", label: "One that holds you", weights: { "space:enclosed": 3, "atmosphere:intimate": 2 } },
    ],
  },
  {
    id: "give",
    prompt: "What should this trip give you?",
    probes: "Travel motivation",
    max: 1,
    options: [
      { id: "rest", photo: "bedLinen", label: "Rest", weights: { "motive:restore": 3, "atmosphere:serene": 1 } },
      { id: "adventure", photo: "rockBrutalist", label: "Edge", weights: { "motive:adventure": 3, "atmosphere:dramatic": 1, "material:concrete": 1 } },
      { id: "inspiration", photo: "archway", label: "Ideas", weights: { "motive:inspire": 3, "language:sculptural": 1, "motive:explore": 1 } },
      { id: "togetherness", photo: "familyLoft", label: "Each other", weights: { "motive:connect": 3, "atmosphere:convivial": 1 } },
    ],
  },
  {
    id: "evening",
    prompt: "How does your evening end?",
    probes: "Atmosphere and social appetite",
    max: 1,
    options: [
      { id: "fire", photo: "fireside", label: "Fireside, one conversation", weights: { "atmosphere:intimate": 3, "language:historic": 1, "space:enclosed": 1 } },
      { id: "alone", photo: "litWindow", label: "Alone with the weather", weights: { "atmosphere:dramatic": 2, "atmosphere:serene": 1, "landscape:coast": 1, "motive:adventure": 1 } },
      { id: "dinner", photo: "dinnerTable", label: "A very long dinner", weights: { "atmosphere:convivial": 3, "motive:celebrate": 2 } },
      { id: "lights", photo: "stringLights", label: "Strung lights and music", weights: { "atmosphere:vibrant": 2, "motive:celebrate": 1, "landscape:coast": 1, "landscape:city": 1 } },
    ],
  },
  {
    id: "story",
    prompt: "What story should the walls tell?",
    probes: "Architectural language, without asking modern versus traditional",
    max: 1,
    options: [
      { id: "weather", photo: "olivePool", label: "Centuries of weather", weights: { "language:historic": 3, "material:stone": 2 } },
      { id: "idea", photo: "rockBrutalist", label: "One bold idea", weights: { "language:sculptural": 2, "language:contemporary": 1, "material:concrete": 2, "atmosphere:dramatic": 1 } },
      { id: "hands", photo: "archway", label: "Made by local hands", weights: { "language:vernacular": 3, "material:earth": 2 } },
      { id: "light", photo: "glassFacade", label: "Walls that dissolve into light", weights: { "language:contemporary": 2, "material:glass": 3, "language:minimalist": 1 } },
      { id: "collected", photo: "artRoom", label: "A life, collected", weights: { "language:eclectic": 3, "motive:inspire": 1, "landscape:city": 1, "atmosphere:vibrant": 1 } },
    ],
  },
  {
    id: "detail",
    prompt: "Which detail would you photograph?",
    probes: "What catches the eye",
    max: 1,
    options: [
      { id: "stair", photo: "floatingStair", label: "The floating stair", weights: { "space:geometric": 2, "language:contemporary": 2, "material:concrete": 1 } },
      { id: "arch", photo: "archDoor", label: "The arched doorway", weights: { "language:vernacular": 2, "language:historic": 1, "motive:explore": 2 } },
      { id: "chandelier", photo: "chandelier", label: "The old chandelier", weights: { "language:eclectic": 2, "language:historic": 1, "atmosphere:vibrant": 1, "motive:inspire": 1 } },
      { id: "lattice", photo: "shojiWindow", label: "The timber lattice", weights: { "language:minimalist": 3, "material:timber": 2, "atmosphere:serene": 1 } },
    ],
  },
  {
    id: "company",
    prompt: "Who is beside you?",
    probes: "Social setting",
    max: 1,
    options: [
      { id: "alone", photo: "litWindow", label: "Nobody. That's the point", weights: { "atmosphere:dramatic": 1, "atmosphere:serene": 1, "motive:restore": 1, "stay:cabin": 1 } },
      { id: "one", photo: "seaBedroom", label: "One person", weights: { "atmosphere:intimate": 3, "stay:heritage": 1, "motive:connect": 1 } },
      { id: "circle", photo: "tuscanDusk", label: "A small circle", weights: { "atmosphere:convivial": 2, "motive:celebrate": 1, "stay:villa": 1 } },
      { id: "crowd", photo: "stringLights", label: "A lively crowd", weights: { "atmosphere:vibrant": 2, "landscape:city": 1, "stay:hotel": 1 } },
    ],
  },
  {
    id: "wake",
    prompt: "Where would you wake up? Choose up to two.",
    probes: "Preferred accommodation character",
    max: 2,
    options: [
      { id: "cabin", photo: "treehouse", label: "A secluded cabin", weights: { "stay:cabin": 3, "landscape:forest": 1 } },
      { id: "villa", photo: "cantilever", label: "An architectural villa", weights: { "stay:villa": 3, "language:contemporary": 1 } },
      { id: "heritage", photo: "tuscanDusk", label: "A heritage house", weights: { "stay:heritage": 3, "language:historic": 1 } },
      { id: "hotel", photo: "artRoom", label: "A design hotel", weights: { "stay:hotel": 3, "landscape:city": 1, "language:eclectic": 1 } },
      { id: "coastal", photo: "whitewashTerrace", label: "A coastal retreat", weights: { "stay:coastal": 3, "landscape:coast": 1 } },
    ],
  },
];
