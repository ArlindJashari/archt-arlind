import type { Company } from "@/lib/intent";
/**
 * Each villa's character (its name, in `villas.ts`, is drawn from what the house is like to live in): three traits, and its
 * gallery sorted by what each photo shows. Indices point into `villa.gallery`, chosen by looking at every
 * photo: `architecture` is the building and its rooms, `amenities` what guests get to use, `moments` the
 * atmosphere (views, details, the day as it is lived). Villas with a single photo have no sorted sets.
 */

export interface ProfilePhoto {
  i: number;
  caption: string;
}

export interface VillaProfile {
  /** Who the house is for, set by hand where reading the villa's text gets it wrong (see `lib/company.ts`). */
  company?: Company[];
  /** One line in the villa's voice. */
  motto: string;
  traits: [string, string, string];
  hero?: number;
  architecture?: ProfilePhoto[];
  amenities?: ProfilePhoto[];
  moments?: number[];
}

export const villaProfiles: Record<string, VillaProfile> = {
  "morning-stone": { motto: "I keep yesterday's sun in my walls for you.", traits: ["Sun-warmed", "Herbal", "Unhurried"] },
  "concrete-poet": { company: ["couple", "alone"], motto: "Every corner of me is a new line of sky.", traits: ["Sculptural", "Bold", "Precise"] },
  "long-table": { motto: "There is always room for one more chair.", traits: ["Generous", "Rooted", "Warm"] },
  "treetop-listener": { motto: "The forest talks; I just hold the door open.", traits: ["Leafy", "Quiet", "Alive"] },
  "sunset-applause": { motto: "Every evening ends with the whole island clapping.", traits: ["Bright", "Breezy", "Joyful"] },
  "storm-watcher": { motto: "Let the Atlantic shout. You're safe in here.", traits: ["Raw", "Dramatic", "Steadfast"] },

  "apres-hearth": {
    motto: "Kick off your boots; the fire is already lit.",
    traits: ["Timbered", "Cosy", "Sociable"],
    hero: 19,
    architecture: [
      { i: 19, caption: "Lit up at dusk" },
      { i: 0, caption: "The vaulted living room" },
      { i: 3, caption: "Beams over the dining hall" },
      { i: 5, caption: "A suite under the roof" },
    ],
    amenities: [
      { i: 18, caption: "Heated outdoor pool" },
      { i: 17, caption: "Indoor pool with a view" },
      { i: 15, caption: "Sauna" },
      { i: 4, caption: "Cinema room" },
    ],
    moments: [1, 2, 12, 8, 14, 7],
  },
  "lakeside-grande-dame": {
    motto: "Darling, the lake is always better from my lawn.",
    traits: ["Grand", "Lakeside", "Hospitable"],
    hero: 0,
    architecture: [
      { i: 4, caption: "French doors to the lake" },
      { i: 7, caption: "The chandelier salon" },
      { i: 13, caption: "Arched glass and iron" },
      { i: 24, caption: "Lake-facing reading corner" },
    ],
    amenities: [
      { i: 1, caption: "Salt-water pool" },
      { i: 15, caption: "Indoor pool" },
      { i: 28, caption: "Wine cellar" },
      { i: 10, caption: "Cinema" },
    ],
    moments: [3, 5, 30, 26, 29, 33],
  },
  "birdsong-hideaway": {
    motto: "Wake slowly. The garden has been up for hours.",
    traits: ["Leafy", "Romantic", "Bookish"],
    hero: 0,
    architecture: [
      { i: 5, caption: "The villa among the trees" },
      { i: 10, caption: "Stone steps to the entrance" },
      { i: 14, caption: "Shuttered facade" },
      { i: 17, caption: "The painted salon" },
    ],
    amenities: [
      { i: 4, caption: "Pool in the garden" },
      { i: 3, caption: "Lunch by the water" },
      { i: 23, caption: "Bright kitchen" },
      { i: 37, caption: "Library" },
    ],
    moments: [15, 16, 6, 7, 8, 13],
  },
  "olive-grove-swimmer": {
    motto: "Dive in. The lake will wait until dinner.",
    traits: ["Luminous", "Aquatic", "Easy"],
    hero: 0,
    architecture: [
      { i: 2, caption: "Stone arches over the pool" },
      { i: 28, caption: "The garden doorway" },
      { i: 29, caption: "Arched windows to the lake" },
      { i: 12, caption: "Open living room" },
    ],
    amenities: [
      { i: 5, caption: "Salt-water pool" },
      { i: 10, caption: "Outdoor dining" },
      { i: 17, caption: "Kitchen" },
      { i: 27, caption: "Marble bathroom" },
    ],
    moments: [3, 8, 1, 30, 34, 13],
  },
  "secret-garden": {
    motto: "Only the hydrangeas know you're here.",
    traits: ["Botanical", "Private", "Panoramic"],
    hero: 0,
    architecture: [
      { i: 15, caption: "Hidden among the trees" },
      { i: 16, caption: "The glass-walled living room" },
      { i: 33, caption: "Music room" },
      { i: 35, caption: "Lake views through every door" },
    ],
    amenities: [
      { i: 13, caption: "Heated infinity pool" },
      { i: 14, caption: "Lake-view terrace" },
      { i: 31, caption: "Fitness room" },
      { i: 32, caption: "Library" },
    ],
    moments: [8, 2, 37, 3, 6, 40],
  },
  "hot-chocolate-host": {
    motto: "Ski to my door. I'll handle the rest.",
    traits: ["Hosted", "Snug", "Alpine"],
    hero: 0,
    architecture: [
      { i: 1, caption: "Above Verbier at blue hour" },
      { i: 14, caption: "Snow on the eaves" },
      { i: 2, caption: "Double-height living room" },
      { i: 4, caption: "Dining by the windows" },
    ],
    amenities: [
      { i: 13, caption: "Outdoor jacuzzi" },
      { i: 12, caption: "Sauna" },
      { i: 10, caption: "Massage room" },
      { i: 11, caption: "Steam room" },
    ],
    moments: [3, 6, 8, 9, 5],
  },
  "soft-spoken-spa": {
    motto: "Timber outside, a whisper of a spa inside.",
    traits: ["Calm", "Crafted", "Restorative"],
    hero: 1,
    architecture: [
      { i: 33, caption: "The facade at night" },
      { i: 3, caption: "Living room in old timber" },
      { i: 21, caption: "The stair hall" },
      { i: 7, caption: "Kitchen in oak and stone" },
    ],
    amenities: [
      { i: 2, caption: "Indoor pool" },
      { i: 25, caption: "Massage room" },
      { i: 27, caption: "Gym" },
      { i: 26, caption: "Bar" },
    ],
    moments: [30, 5, 0, 12, 24, 31],
  },
  "valley-watcher": {
    motto: "I see the whole valley wake up, every morning.",
    traits: ["Perched", "Earthy", "Starlit"],
    hero: 26,
    architecture: [
      { i: 26, caption: "Stone and larch on the slope" },
      { i: 2, caption: "Living room under the beams" },
      { i: 0, caption: "Windows to the peaks" },
      { i: 4, caption: "Kitchen" },
    ],
    amenities: [
      { i: 8, caption: "Hot tub" },
      { i: 7, caption: "Wood-fired bath with a view" },
      { i: 13, caption: "Gym" },
      { i: 3, caption: "Dining with the view" },
    ],
    moments: [27, 25, 1, 21, 19, 9],
  },
  "jewel-box": {
    motto: "Small treasures behind every timber door.",
    traits: ["Glowing", "Pampering", "Central"],
    hero: 0,
    architecture: [
      { i: 1, caption: "Open living room" },
      { i: 2, caption: "Dining under the beams" },
      { i: 8, caption: "Lounge and bar" },
      { i: 14, caption: "The stair hall" },
    ],
    amenities: [
      { i: 9, caption: "Indoor pool" },
      { i: 10, caption: "Pool and spa" },
      { i: 12, caption: "Treatment room" },
      { i: 13, caption: "Hammam" },
    ],
    moments: [11, 16, 17, 18, 15, 4],
  },
  "little-fireside": {
    motto: "Small enough to feel like home, close enough to the lifts.",
    traits: ["Cosy", "Easy", "Family"],
    hero: 0,
    architecture: [
      { i: 0, caption: "Living room" },
      { i: 1, caption: "Dining nook" },
      { i: 2, caption: "Kitchen" },
    ],
  },
  "cliffside-swimmer": {
    motto: "Step off my terrace and the sea is right there.",
    traits: ["Whitewashed", "Salty", "Free"],
    hero: 6,
    architecture: [
      { i: 0, caption: "Low and white on the rocks" },
      { i: 15, caption: "The courtyard" },
      { i: 22, caption: "Long living room" },
      { i: 33, caption: "Built-in seating" },
    ],
    amenities: [
      { i: 2, caption: "Infinity pool" },
      { i: 13, caption: "Outdoor dining" },
      { i: 17, caption: "Kitchen" },
      { i: 36, caption: "Tiled bathroom" },
    ],
    moments: [3, 4, 11, 14, 21, 37],
  },
  "garden-islander": {
    motto: "Barefoot is the dress code.",
    traits: ["Tropical", "Sunny", "Laid-back"],
    hero: 0,
    architecture: [
      { i: 23, caption: "Bungalows in the garden" },
      { i: 25, caption: "White shutters and palms" },
      { i: 14, caption: "Open living and dining" },
      { i: 1, caption: "A four-poster suite" },
    ],
    amenities: [
      { i: 16, caption: "Heated pool" },
      { i: 26, caption: "Poolside cabana" },
      { i: 22, caption: "Shaded dining pavilion" },
      { i: 19, caption: "Daybed over the view" },
    ],
    moments: [15, 27, 29, 17, 21, 2],
  },
  "glass-horizon": {
    motto: "Slide me open. The hills come right in.",
    traits: ["Open", "Golden", "Contemporary"],
    hero: 9,
    architecture: [
      { i: 9, caption: "Long and low on the hill" },
      { i: 1, caption: "Glass walls under the roof" },
      { i: 6, caption: "The terrace at dusk" },
      { i: 41, caption: "Timber and light inside" },
    ],
    amenities: [
      { i: 11, caption: "Pool into the hills" },
      { i: 2, caption: "Outdoor dining" },
      { i: 14, caption: "Kitchen" },
      { i: 25, caption: "Living room library" },
    ],
    moments: [7, 18, 19, 33, 3, 21],
  },
  "quiet-earth": {
    // Five bedrooms, but its whole story is a retreat: for two, or for one.
    company: ["couple", "alone"],
    motto: "Breathe out. My walls are made of the ground itself.",
    traits: ["Earthen", "Silent", "Slow"],
    hero: 0,
    architecture: [
      { i: 5, caption: "Rammed earth in the cork oaks" },
      { i: 11, caption: "Vaulted living room" },
      { i: 28, caption: "Doorways in a line" },
      { i: 21, caption: "Curved earthen walls" },
    ],
    amenities: [
      { i: 1, caption: "Pool" },
      { i: 3, caption: "Shaded terrace" },
      { i: 14, caption: "Dining hall" },
      { i: 23, caption: "Freestanding bath" },
    ],
    moments: [18, 6, 9, 26, 34, 4],
  },
  "pine-path": {
    motto: "Follow the pines. The sea is at the end of me.",
    traits: ["Shaded", "Barefoot", "Discreet"],
    hero: 12,
    architecture: [
      { i: 7, caption: "Low among the lawns" },
      { i: 8, caption: "Shaded terraces" },
      { i: 21, caption: "Living room to the garden" },
      { i: 26, caption: "Kitchen" },
    ],
    amenities: [
      { i: 13, caption: "Pool" },
      { i: 5, caption: "Pergola dining" },
      { i: 24, caption: "Family dining" },
      { i: 4, caption: "Loungers under the pines" },
    ],
    moments: [3, 1, 6, 2, 0, 29],
  },
};
