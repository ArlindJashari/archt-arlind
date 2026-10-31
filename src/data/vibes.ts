import type { Feeling } from "@/data/villas";
import type { Company, Intent } from "@/lib/intent";
import type { ThemeId } from "@/lib/themes";
import { photos, type Photo } from "@/data/taste/imagery";
import loneField from "@/assets/concierge-lone-field.jpg";
import meadow from "@/assets/footer-meadow.jpg";
import motorbike from "@/assets/letter-motorbike-ride.jpg";
import estateHorses from "@/assets/letter-estate-horses.jpg";
import snowArrival from "@/assets/letter-snow-departure.jpg";
import pierJump from "@/assets/letter-pier-jump.jpg";
import dockDive from "@/assets/letter-dock-dive.jpg";
import longTable from "@/assets/letter-long-table.jpg";
import ponyRiver from "@/assets/letter-pony-river.jpg";
import arrivalDogs from "@/assets/letter-arrival-dogs.jpg";
import lawnSunset from "@/assets/vibe-couple-lawn-sunset.jpg";
import windowLunch from "@/assets/vibe-couple-window-lunch.jpg";
import junglePool from "@/assets/vibe-couple-jungle-pool.jpg";
import gardenStroll from "@/assets/vibe-couple-garden-stroll.jpg";
import tuscanChairs from "@/assets/vibe-couple-tuscan-chairs.jpg";
import terraceToast from "@/assets/vibe-couple-terrace-toast.jpg";
import boatChampagne from "@/assets/vibe-couple-boat-champagne.jpg";
import jungleBalcony from "@/assets/vibe-jungle-balcony.jpg";
import safariSundowner from "@/assets/vibe-safari-sundowner.jpg";
import porchReading from "@/assets/vibe-porch-reading.jpg";
import horsesShore from "@/assets/vibe-horses-shore.jpg";
import horsesHills from "@/assets/vibe-horses-hills.jpg";

/**
 * Vibes: the moments a search line calls up, shown under the hero while the guest writes. Each is a photograph
 * with a line of its own and what it stands for (feelings, who it is for, its setting), so "I want to celebrate
 * with my wife" brings up evenings for two and "I want to disappear" brings up solitude. To add one, add a row:
 * the picker reads the tags, nothing else needs changing.
 */

export interface Vibe {
  id: string;
  title: string;
  src: string;
  pos?: string;
  feelings: Feeling[];
  /** Who the moment is for; left out, it suits anyone. */
  company?: Company[];
  themes?: ThemeId[];
  /** Real photographs of the moment, chosen for it: they come before the placeholders that also fit. */
  lead?: boolean;
  /** A wish no villa filter covers, read from the line itself ("with horses", "animals"). */
  wishes?: Wish[];
}

// Wishes the vibes can answer though no villa is tagged for them (so they never narrow the results).
type Wish = "animals" | "boat";
const wishWords: Record<Wish, RegExp> = {
  animals: /\b(animals?|horses?|horse ?riding|riding|pon(?:y|ies)|equestrian|safari|wildlife|elephants?|dogs?|pets?)\b/i,
  boat: /\b(boats?|boating|yachts?|yachting|sail(?:ing|boat)?|catamaran|on the water|cruise)\b/i,
};

const p = (id: keyof typeof photos) => {
  const photo: Photo = photos[id];
  return { src: photo.src, pos: photo.pos };
};

export const vibes: Vibe[] = [
  // On your own
  { id: "lone-field", title: "Nobody for miles", src: loneField, feelings: ["disconnect", "nature"], company: ["alone"], themes: ["countryside", "outdoors"] },
  { id: "desert-stars", title: "Stars, and nothing else", ...p("desertNight"), feelings: ["disconnect", "privacy"], company: ["alone", "couple"], themes: ["warm"] },
  { id: "slow-afternoon", title: "An afternoon with no plan", ...p("slowAfternoon"), feelings: ["disconnect"], company: ["alone"], themes: ["warm"] },
  { id: "meadow", title: "Only the wind talking", src: meadow, feelings: ["disconnect", "nature"], company: ["alone"], themes: ["countryside", "sea"] },
  { id: "quiet-room", title: "A quiet room, soft light", ...p("zenRoom"), feelings: ["disconnect", "inspired"], company: ["alone"], themes: ["modern"] },
  { id: "storm", title: "Watching the storm come in", ...p("cliffHouse"), feelings: ["disconnect", "privacy"], company: ["alone", "couple"], themes: ["sea", "view"] },
  { id: "own-pool", title: "A pool all to yourself", ...p("aerialPool"), feelings: ["disconnect", "privacy"], company: ["alone"], themes: ["pool", "warm"] },
  { id: "treetops", title: "Mornings in the treetops", ...p("treehouse"), feelings: ["disconnect", "nature"], company: ["alone", "couple"], themes: ["tropical", "outdoors"] },

  // The two of you (listed first: these lead whenever a line is for two)
  { id: "terrace-toast", title: "A toast, and a dance", src: terraceToast, pos: "50% 45%", feelings: ["celebrate"], company: ["couple"], themes: ["sea", "sunset", "view"], lead: true },
  { id: "boat-champagne", title: "Champagne on deck", src: boatChampagne, pos: "50% 45%", feelings: ["celebrate"], company: ["couple"], themes: ["boat", "sea", "warm"], wishes: ["boat"], lead: true },
  { id: "lawn-sunset", title: "Wine on the lawn at sunset", src: lawnSunset, pos: "50% 70%", feelings: ["celebrate", "privacy"], company: ["couple"], themes: ["sunset", "view", "countryside", "garden"], lead: true },
  { id: "jungle-pool", title: "A pool in the jungle, for two", src: junglePool, pos: "50% 60%", feelings: ["privacy", "disconnect"], company: ["couple"], themes: ["tropical", "pool"], lead: true },
  { id: "window-lunch", title: "Lunch above the valley", src: windowLunch, pos: "50% 65%", feelings: ["privacy", "celebrate", "disconnect"], company: ["couple"], themes: ["view", "countryside"], lead: true },
  { id: "tuscan-chairs", title: "Two chairs, the whole of Tuscany", src: tuscanChairs, pos: "50% 75%", feelings: ["privacy", "disconnect"], company: ["couple"], themes: ["countryside", "view", "warm"], lead: true },
  { id: "garden-stroll", title: "An evening walk in the garden", src: gardenStroll, pos: "50% 55%", feelings: ["privacy", "celebrate"], company: ["couple"], themes: ["garden", "traditional"], lead: true },

  // Far away (chosen photographs: they lead for disappearing and disconnecting)
  { id: "jungle-balcony", title: "Above the jungle, out of reach", src: jungleBalcony, pos: "50% 60%", feelings: ["disconnect", "privacy"], company: ["couple", "alone"], themes: ["tropical", "pool", "view"], lead: true },
  { id: "safari-sundowner", title: "Sundowner with the herd", src: safariSundowner, pos: "50% 60%", feelings: ["disconnect", "nature"], company: ["couple"], themes: ["warm", "sunset", "outdoors"], wishes: ["animals"], lead: true },
  { id: "porch-reading", title: "Reading until the sun goes", src: porchReading, pos: "50% 55%", feelings: ["disconnect", "privacy"], company: ["couple"], themes: ["sea", "sunset"], lead: true },
  { id: "horses-shore", title: "Horses on the shore", src: horsesShore, pos: "50% 55%", feelings: ["disconnect", "nature"], themes: ["sea", "view"], wishes: ["animals"], lead: true },
  { id: "horses-hills", title: "Horses in the hills", src: horsesHills, pos: "50% 60%", feelings: ["disconnect", "nature"], themes: ["countryside", "garden"], wishes: ["animals"], lead: true },
  { id: "motorbike", title: "Two on a bike, nowhere to be", src: motorbike, feelings: ["celebrate", "privacy", "inspired"], company: ["couple"], themes: ["tropical", "warm"] },
  { id: "sea-bed", title: "Waking up to the sea, together", ...p("seaBedroom"), feelings: ["privacy", "celebrate", "disconnect"], company: ["couple"], themes: ["sea", "view"] },
  { id: "sunset-toast", title: "A toast as the sun goes down", ...p("mountainPool"), feelings: ["celebrate", "privacy"], company: ["couple"], themes: ["sunset", "view", "pool"] },
  { id: "snow-arrival", title: "Arriving in style", src: snowArrival, feelings: ["celebrate"], company: ["couple"], themes: ["mountains"] },
  { id: "hidden-pool", title: "A hidden pool for two", ...p("rockPool"), feelings: ["privacy", "celebrate"], company: ["couple"], themes: ["pool", "garden"] },
  { id: "estate", title: "A weekend on the estate", src: estateHorses, feelings: ["privacy", "nature"], company: ["couple", "family"], themes: ["countryside", "lake"] },
  { id: "garden-lunch", title: "Long lunch, slow afternoon", ...p("gardenLounge"), feelings: ["inspired", "privacy"], company: ["couple", "alone"], themes: ["garden", "warm"] },
  { id: "aperitivo", title: "Aperitivo above the sea", ...p("whitewashTerrace"), feelings: ["celebrate", "inspired"], company: ["couple", "friends"], themes: ["sea", "view", "sunset"] },

  // With friends
  { id: "pier-jump", title: "Everyone in the water", src: pierJump, feelings: ["celebrate"], company: ["friends"], themes: ["sea", "boat"] },
  { id: "last-one-in", title: "Last one in", src: dockDive, feelings: ["celebrate", "nature"], company: ["friends", "family"], themes: ["lake", "boat"] },
  { id: "long-table", title: "One long table by the lake", src: longTable, feelings: ["celebrate", "family"], company: ["friends", "family"], themes: ["lake", "chef"] },
  { id: "poolside", title: "Poolside, all afternoon", ...p("rivieraPool"), feelings: ["celebrate"], company: ["friends"], themes: ["pool", "warm"] },
  { id: "late-dinner", title: "Dinner that runs past midnight", ...p("tuscanDusk"), feelings: ["celebrate", "family"], company: ["friends", "family"], themes: ["countryside", "wine", "chef"] },

  // The whole family
  { id: "river-days", title: "Summer days in the river", src: ponyRiver, feelings: ["family", "nature"], company: ["family"], themes: ["outdoors"] },
  { id: "arrival-dogs", title: "Everyone came, the dogs too", src: arrivalDogs, feelings: ["family"], company: ["family"], themes: ["countryside"] },
  { id: "courtyard", title: "Cooking together outside", ...p("earthCourtyard"), feelings: ["family", "nature"], company: ["family", "friends"], themes: ["chef", "traditional"] },
  { id: "room-for-all", title: "Room for everyone", ...p("familyLoft"), feelings: ["family"], company: ["family", "friends"], themes: ["modern"] },

  // Anyone
  { id: "safari", title: "Elephants at breakfast", ...p("safariTent"), feelings: ["nature", "inspired"], themes: ["outdoors", "warm"] },
  { id: "rainforest", title: "Rain on the forest roof", ...p("jungleDeck"), feelings: ["nature", "disconnect"], themes: ["tropical"] },
  { id: "art-house", title: "A house full of art", ...p("artRoom"), feelings: ["inspired"], themes: ["fireplace", "traditional"] },
  { id: "sculpted", title: "Light on curved walls", ...p("curvedCourt"), feelings: ["inspired"], themes: ["modern", "pool"] },
  { id: "olive-pool", title: "Olive trees and an endless pool", ...p("olivePool"), feelings: ["privacy", "disconnect"], themes: ["pool", "sea", "view", "countryside"] },
];

const SHOW = 8;

/**
 * The vibes for what has been written, best first, or null when the line names no feeling, company or setting
 * (the hero keeps its own row then). A vibe for someone else (a family scene for a couple) is left out.
 */
export const pickVibes = (i: Pick<Intent, "feeling" | "company" | "themes"> & { notThemes?: ThemeId[]; adultsOnly?: boolean; line?: string }): Vibe[] | null => {
  const wished = (Object.keys(wishWords) as Wish[]).filter((w) => i.line && wishWords[w].test(i.line));
  if (!i.feeling && !i.company && !i.themes.length && !wished.length) return null;
  const scored = vibes
    .filter((v) => !(i.adultsOnly && v.company?.includes("family") && v.company.length === 1))
    .filter((v) => !v.themes?.some((t) => i.notThemes?.includes(t)))
    .filter((v) => !i.company || !v.company || v.company.includes(i.company))
    .map((v, at) => ({
      v,
      at,
      score:
        (i.feeling && v.feelings.includes(i.feeling) ? 4 - v.feelings.indexOf(i.feeling) * 0.5 : 0) +
        (i.company && v.company?.includes(i.company) ? 3 - v.company.indexOf(i.company) * 0.5 : 0) +
        (v.themes?.filter((t) => i.themes.includes(t)).length ?? 0) * 1.5 +
        (v.wishes?.filter((w) => wished.includes(w)).length ?? 0) * 3 +
        (v.lead && (!i.company || !v.company || v.company.includes(i.company)) && (!i.feeling || v.feelings.includes(i.feeling)) ? 1.5 : 0),
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.at - b.at);
  return scored.length ? scored.slice(0, SHOW).map((s) => s.v) : null;
};

const feelingLead: Record<Feeling, string> = {
  disconnect: "Far from everything",
  privacy: "Unseen, unhurried",
  celebrate: "Celebrating",
  nature: "Out in nature",
  inspired: "Inspired",
  family: "Together",
};
const companyLine: Record<Company, string> = {
  alone: "on your own",
  couple: "the two of you",
  friends: "with friends",
  family: "with the family",
};

/** The row's heading: "Celebrating, the two of you", "Far from everything, on your own". */
export const vibesHeading = (feeling?: Feeling, company?: Company) => {
  if (feeling === "family" && company === "family") return "Together, as a family";
  const parts = [feeling && feelingLead[feeling], company && companyLine[company]].filter(Boolean) as string[];
  if (!parts.length) return "Your vibe";
  const line = parts.join(", ");
  return line[0].toUpperCase() + line.slice(1);
};
