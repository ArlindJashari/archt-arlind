/**
 * The Archtaste taste framework: seven dimensions, each with a handful of values.
 * Every quiz answer adds weight to "dimension:value" traits. The resulting trait vector is the
 * durable record of someone's taste; profile names are a readable summary of it.
 */
export const dimensions = {
  language: { label: "Architectural language", values: ["contemporary", "vernacular", "historic", "sculptural", "minimalist", "eclectic"] },
  material: { label: "Materials", values: ["stone", "timber", "concrete", "glass", "earth"] },
  atmosphere: { label: "Atmosphere", values: ["serene", "dramatic", "intimate", "convivial", "vibrant"] },
  landscape: { label: "Landscape", values: ["forest", "mountain", "coast", "countryside", "city"] },
  space: { label: "Spatial feeling", values: ["open", "enclosed", "fluid", "geometric"] },
  motive: { label: "Travel motivation", values: ["restore", "adventure", "inspire", "connect", "explore", "celebrate"] },
  stay: { label: "Stay character", values: ["cabin", "villa", "heritage", "hotel", "coastal"] },
} as const;

export type Dimension = keyof typeof dimensions;
export type TraitValue<D extends Dimension> = (typeof dimensions)[D]["values"][number];
export type TraitKey = { [D in Dimension]: `${D}:${TraitValue<D>}` }[Dimension];
export type TraitWeights = Partial<Record<TraitKey, number>>;
export type TraitVector = Partial<Record<TraitKey, number>>;

export const dimensionKeys = Object.keys(dimensions) as Dimension[];

export const allTraits: TraitKey[] = dimensionKeys.flatMap((d) => dimensions[d].values.map((v) => `${d}:${v}` as TraitKey));

export const splitTrait = (key: TraitKey): { dimension: Dimension; value: string } => {
  const [dimension, value] = key.split(":");
  return { dimension: dimension as Dimension, value };
};

/** Human wording for each trait, used on the results page and in emails. */
export const traitLabels: Record<TraitKey, string> = {
  "language:contemporary": "Contemporary lines",
  "language:vernacular": "Vernacular, handmade",
  "language:historic": "Historic character",
  "language:sculptural": "Sculptural form",
  "language:minimalist": "Minimalist restraint",
  "language:eclectic": "Collected, layered",
  "material:stone": "Stone",
  "material:timber": "Timber",
  "material:concrete": "Raw concrete",
  "material:glass": "Glass and light",
  "material:earth": "Plaster and clay",
  "atmosphere:serene": "Serene",
  "atmosphere:dramatic": "Dramatic",
  "atmosphere:intimate": "Intimate",
  "atmosphere:convivial": "Convivial",
  "atmosphere:vibrant": "Vibrant",
  "landscape:forest": "Forest",
  "landscape:mountain": "Mountains",
  "landscape:coast": "Coastline",
  "landscape:countryside": "Countryside",
  "landscape:city": "City culture",
  "space:open": "Open and expansive",
  "space:enclosed": "Enclosed and intimate",
  "space:fluid": "Fluid and connected",
  "space:geometric": "Structured and geometric",
  "motive:restore": "Restoration",
  "motive:adventure": "Adventure",
  "motive:inspire": "Inspiration",
  "motive:connect": "Connection",
  "motive:explore": "Exploration",
  "motive:celebrate": "Celebration",
  "stay:cabin": "Secluded cabin",
  "stay:villa": "Architectural villa",
  "stay:heritage": "Heritage house",
  "stay:hotel": "Design hotel",
  "stay:coastal": "Coastal retreat",
};
