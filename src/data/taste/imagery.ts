import cliff from "@/assets/taste-secluded.jpg";
import tuscan from "@/assets/villa-featured-3.jpg";
import treehouse from "@/assets/taste-nature.jpg";
import cantilever from "@/assets/taste-modern-statement.jpg";
import olivePool from "@/assets/hero-villa.jpg";
import zen from "@/assets/taste-minimal-zen.jpg";
import art from "@/assets/taste-art-house.jpg";
import loft from "@/assets/taste-family.jpg";
import curved from "@/assets/taste-sculptural.jpg";
import seaBed from "@/assets/villa-featured-1.jpg";
import mountainPool from "@/assets/villa-featured-2.jpg";
import jungle from "@/assets/villa-featured-4.jpg";
import whitewash from "@/assets/villa-featured-5.jpg";
import brutalist from "@/assets/villa-featured-6.jpg";
import bougainvillea from "@/assets/taste-mediterranean.jpg";
import earthCourtyard from "@/assets/mood-earth-courtyard.jpg";
import desertNight from "@/assets/mood-desert-night.jpg";
import slowAfternoon from "@/assets/mood-slow-afternoon.jpg";
import safariTent from "@/assets/mood-safari-tent.jpg";
import gardenLounge from "@/assets/mood-garden-lounge.jpg";
import rockPool from "@/assets/mood-rock-pool.jpg";
import aerialPool from "@/assets/mood-aerial-pool.jpg";
import rivieraPool from "@/assets/mood-riviera-pool.jpg";
import poolsideLounge from "@/assets/mood-poolside-lounge.jpg";
import lanternSupper from "@/assets/mood-lantern-supper.jpg";
import familyArrival from "@/assets/mood-family-arrival.jpg";
import introSeaVilla from "@/assets/quiz-intro/sea-villa.jpg";
import introSandHouse from "@/assets/quiz-intro/sand-house.jpg";
import introJunglePool from "@/assets/quiz-intro/jungle-pool.jpg";
import introFirepit from "@/assets/quiz-intro/firepit.jpg";
import introLanternLounge from "@/assets/quiz-intro/lantern-lounge.jpg";
import introIslandVilla from "@/assets/quiz-intro/island-villa.jpg";
import introPalmDoor from "@/assets/quiz-intro/palm-door.jpg";
import introSeaRoom from "@/assets/quiz-intro/sea-room.jpg";
import introOliveDusk from "@/assets/quiz-intro/olive-dusk.jpg";
import introCapeCourt from "@/assets/quiz-intro/cape-court.jpg";
import introSunkenLounge from "@/assets/quiz-intro/sunken-lounge.jpg";
import introTallWindows from "@/assets/quiz-intro/tall-windows.jpg";
import introMistPool from "@/assets/quiz-intro/mist-pool.jpg";
import introMintHouse from "@/assets/quiz-intro/mint-house.jpg";
import introCourtHall from "@/assets/quiz-intro/court-hall.jpg";
import introDuskTerrace from "@/assets/quiz-intro/dusk-terrace.jpg";
import introQuiet from "@/assets/quiz-intro/quiet.jpg";
import introCanopy from "@/assets/quiz-intro/canopy.jpg";
import introTerracotta from "@/assets/quiz-intro/terracotta.jpg";
import introShadow from "@/assets/quiz-intro/shadow.jpg";
import introHorizon from "@/assets/quiz-intro/horizon.jpg";
import introGallery from "@/assets/quiz-intro/gallery.jpg";
import introLongTable from "@/assets/quiz-intro/long-table.jpg";
import introClearLine from "@/assets/quiz-intro/clear-line.jpg";
import introCandle from "@/assets/quiz-intro/candle.jpg";

export interface Photo {
  src: string;
  alt: string;
  /** CSS object-position: where the subject sits in the frame. */
  pos?: string;
  /** Crop in towards `pos` (1 = whole image). Lets one photograph yield material and detail shots. */
  zoom?: number;
}

/**
 * Every image the quiz and results use, by slot name. THIS IS THE ONLY FILE TO EDIT WHEN REAL
 * PHOTOGRAPHY ARRIVES: keep the ids, replace `src` (and tune `pos`/`zoom`), and drop `zoom` for
 * photos that are already tight detail shots. Current files are AI-generated placeholders.
 */
export const photos = {
  // Whole scenes
  cliffHouse: { src: cliff, alt: "A lit house on a storm-lit sea cliff", pos: "30% 40%" },
  tuscanDusk: { src: tuscan, alt: "Stone farmhouse at dusk with a candlelit long table" },
  treehouse: { src: treehouse, alt: "Timber house among tall trees", pos: "50% 40%" },
  cantilever: { src: cantilever, alt: "Concrete cantilever and glass staircase", pos: "50% 45%" },
  olivePool: { src: olivePool, alt: "Stone villa, olive trees and an infinity pool above the sea", pos: "40% 50%" },
  zenRoom: { src: zen, alt: "Timber room with a low table and soft light", pos: "50% 60%" },
  artRoom: { src: art, alt: "Living room hung with paintings, a fire burning", pos: "50% 50%" },
  familyLoft: { src: loft, alt: "Double-height living space with a mezzanine", pos: "50% 55%" },
  curvedCourt: { src: curved, alt: "Curved sand-coloured walls around a pool", pos: "55% 55%" },
  seaBedroom: { src: seaBed, alt: "Bedroom opening onto the sea at sunrise", pos: "50% 50%" },
  mountainPool: { src: mountainPool, alt: "Infinity pool reflecting a sunset over mountains", pos: "50% 55%" },
  jungleDeck: { src: jungle, alt: "Timber-roofed pavilion in the rainforest", pos: "60% 50%" },
  poolsideLounge: { src: poolsideLounge, alt: "A white corner sofa beside a blue pool among palms, seen from above", pos: "50% 36%" },
  lanternSupper: { src: lanternSupper, alt: "A candlelit supper table and lanterns beside a courtyard pool at dusk", pos: "48% 60%" },
  // The /quiz invitation's own photographs (references from Pinterest: clear the rights before going live)
  introSeaVilla: { src: introSeaVilla, alt: "A pale villa and sunken lounge on a pool above the sea", pos: "60% 55%" },
  introSandHouse: { src: introSandHouse, alt: "A sand-coloured house behind palms", pos: "50% 60%" },
  introJunglePool: { src: introJunglePool, alt: "An infinity pool and daybed over a forest valley", pos: "50% 65%" },
  introFirepit: { src: introFirepit, alt: "A fire pit lounge beside a pool at sunset", pos: "50% 70%" },
  introLanternLounge: { src: introLanternLounge, alt: "A lantern-lit lounge beside a pool at dusk", pos: "50% 68%" },
  introIslandVilla: { src: introIslandVilla, alt: "A villa on a sand spit in turquoise water", pos: "50% 35%" },
  introPalmDoor: { src: introPalmDoor, alt: "A white house with a timber door under palms", pos: "50% 50%" },
  introSeaRoom: { src: introSeaRoom, alt: "A sunlit living room open to the sea", pos: "50% 65%" },
  introOliveDusk: { src: introOliveDusk, alt: "An olive tree over a pool at sunset", pos: "50% 50%" },
  introCapeCourt: { src: introCapeCourt, alt: "A clay tennis court on a cape in the sea", pos: "50% 55%" },
  introSunkenLounge: { src: introSunkenLounge, alt: "A sunken lounge set into a pool", pos: "50% 70%" },
  introTallWindows: { src: introTallWindows, alt: "A tall timber room facing palms and the sea", pos: "50% 60%" },
  introMistPool: { src: introMistPool, alt: "A pavilion pool in a misty forest", pos: "50% 70%" },
  introMintHouse: { src: introMintHouse, alt: "A pale green mid-century house in a tropical garden", pos: "50% 55%" },
  introCourtHall: { src: introCourtHall, alt: "An indoor tennis court under a vaulted roof", pos: "50% 60%" },
  introDuskTerrace: { src: introDuskTerrace, alt: "A long infinity pool along a terrace at sunset", pos: "50% 60%" },
  introQuiet: { src: introQuiet, alt: "A pool terrace above a calm sea", pos: "50% 60%" },
  introCanopy: { src: introCanopy, alt: "A glass pavilion and pool among trees", pos: "50% 60%" },
  introTerracotta: { src: introTerracotta, alt: "A warm stone terrace above a bay at sunset", pos: "50% 55%" },
  introShadow: { src: introShadow, alt: "A dark stone terrace over the sea at dusk", pos: "50% 60%" },
  introHorizon: { src: introHorizon, alt: "A white villa on a headland above a bay", pos: "50% 50%" },
  introGallery: { src: introGallery, alt: "A long low lounge opening to the sea", pos: "50% 60%" },
  introLongTable: { src: introLongTable, alt: "A lit villa and dining table beside a pool", pos: "50% 55%" },
  introClearLine: { src: introClearLine, alt: "A flat-roofed villa with a fire pit and pool", pos: "50% 55%" },
  introCandle: { src: introCandle, alt: "A candlelit terrace over the coast at sunset", pos: "50% 65%" },
  familyArrival: { src: familyArrival, alt: "A family walking barefoot to a thatched house among palms", pos: "50% 68%" },
  whitewashTerrace: { src: whitewash, alt: "Whitewashed terrace with blue accents above the sea", pos: "50% 50%" },
  rockBrutalist: { src: brutalist, alt: "Concrete house on a rock in rough sea", pos: "50% 45%" },
  archway: { src: bougainvillea, alt: "Whitewashed house with an arched door and bougainvillea", pos: "50% 55%" },

  // Mood photography (the site's editorial look: warm sun, natural materials, slow living)
  earthCourtyard: { src: earthCourtyard, alt: "Earthen courtyard with clay pots and a wood fire under a tree", pos: "50% 60%" },
  desertNight: { src: desertNight, alt: "Lantern-lit adobe house in the dunes under a starry sky", pos: "50% 62%" },
  slowAfternoon: { src: slowAfternoon, alt: "Hands doing a crossword in the sun, an ice lolly melting", pos: "50% 60%" },
  safariTent: { src: safariTent, alt: "Elephants grazing outside an open safari tent, seen from the bed", pos: "50% 74%" },
  gardenLounge: { src: gardenLounge, alt: "Curved linen sofa in a sunlit succulent garden", pos: "50% 40%" },
  rockPool: { src: rockPool, alt: "Natural stone pool among boulders and olive trees", pos: "50% 60%" },
  aerialPool: { src: aerialPool, alt: "A swimmer in a pale-green pool, seen from above", pos: "50% 50%" },
  rivieraPool: { src: rivieraPool, alt: "Red-striped loungers and scalloped parasols by a pool under olive trees", pos: "60% 50%" },

  // Material and detail crops (zoomed from the scenes above)
  stoneWall: { src: olivePool, alt: "Honey-coloured limestone wall", pos: "8% 60%", zoom: 2.8 },
  timberCeiling: { src: zen, alt: "Pale timber ceiling", pos: "50% 6%", zoom: 2.4 },
  concreteSoffit: { src: cantilever, alt: "Board-marked concrete soffit", pos: "22% 22%", zoom: 2.6 },
  plasterWall: { src: bougainvillea, alt: "Lime-washed plaster wall", pos: "50% 58%", zoom: 2.6 },
  glassFacade: { src: cantilever, alt: "Glass facade framed in black steel", pos: "88% 40%", zoom: 2.2 },
  floatingStair: { src: cantilever, alt: "Floating stone stair", pos: "85% 85%", zoom: 2.6 },
  archDoor: { src: bougainvillea, alt: "Arched doorway and stone steps", pos: "66% 72%", zoom: 2.2 },
  chandelier: { src: art, alt: "Iron chandelier above a gallery wall", pos: "50% 8%", zoom: 2.4 },
  shojiWindow: { src: zen, alt: "Timber lattice window onto bare trees", pos: "50% 45%", zoom: 2.4 },
  fireside: { src: art, alt: "A fire in a stone hearth", pos: "50% 67%", zoom: 2.5 },
  litWindow: { src: cliff, alt: "Warm light in a window against the dusk sea", pos: "24% 42%", zoom: 3.4 },
  dinnerTable: { src: tuscan, alt: "A long table set with candles and glasses", pos: "55% 85%", zoom: 2.1 },
  forestCanopy: { src: jungle, alt: "Palms and rainforest canopy", pos: "92% 62%", zoom: 2.2 },
  seaHorizon: { src: seaBed, alt: "Sun on a calm sea", pos: "55% 52%", zoom: 2.2 },
  mountainRidges: { src: mountainPool, alt: "Layered mountain ridges at dusk", pos: "75% 45%", zoom: 2 },
  cypressFields: { src: tuscan, alt: "Cypress trees and lawn at dusk", pos: "20% 45%", zoom: 2.2 },
  poolCurve: { src: curved, alt: "A curved pool edge in sunlight", pos: "70% 80%", zoom: 2 },
  stringLights: { src: whitewash, alt: "String lights above a white terrace", pos: "60% 12%", zoom: 2.2 },
  bedLinen: { src: seaBed, alt: "A bed dressed in pale linen facing the sea", pos: "80% 85%", zoom: 1.9 },

  // Taste Quiz slots still waiting for their own photograph (placeholders cropped from the scenes above).
  // TODO(photography): a city scene (a street, rooftops or a town-house window) for "In a city".
  cityLife: { src: art, alt: "A high-ceilinged city room under an old chandelier", pos: "50% 20%", zoom: 1.6 },
} satisfies Record<string, Photo>;

export type PhotoId = keyof typeof photos;
