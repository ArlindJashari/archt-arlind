import type { Villa } from "@/data/villas";

/**
 * What sets a villa apart within the collection, worked out from the collection itself so every line is true:
 * something only it has, how rare its kind is, its size among the houses, and the best value of its kind. At most
 * three, the most distinctive first; a villa with nothing that stands out gets none.
 */

// An amenity as the words that matter, with synonyms made one: "Home cinema" and "Movie room" are both {cinema}.
const synonyms: Record<string, string> = { movie: "cinema", film: "cinema", screen: "cinema", grill: "barbecue", bbq: "barbecue", jacuzzi: "hottub" };
const filler = new Set(["a", "an", "the", "to", "of", "with", "and", "private", "home", "room", "outdoor", "heated"]);
const words = (amenity: string) =>
  new Set(
    amenity
      .toLowerCase()
      .replace(/hot tub/g, "hottub")
      .split(/[^a-z]+/)
      .filter((w) => w && !filler.has(w))
      .map((w) => synonyms[w] ?? w)
  );
// Alike when one's words are all in the other's: "Infinity pool" is like "Heated infinity salt-water pool".
const alike = (a: string, b: string) => {
  const [x, y] = [words(a), words(b)];
  const within = (p: Set<string>, q: Set<string>) => p.size > 0 && [...p].every((w) => q.has(w));
  return within(x, y) || within(y, x);
};

export const highlights = (villa: Villa, all: Villa[]): string[] => {
  const others = all.filter((v) => v.id !== villa.id);
  const lines: string[] = [];

  // Something no other house offers, under any name.
  const only = villa.amenities.find((a) => !others.some((v) => v.amenities.some((b) => alike(a, b))));
  if (only) lines.push(`${only}, found in no other house of ours`);

  // A rare kind of house.
  const kin = all.filter((v) => v.archetype === villa.archetype).length;
  if (kin === 1) lines.push(`Our only ${villa.archetype} house`);
  else if (kin <= 5) lines.push(`One of only ${kin} ${villa.archetype} houses among our ${all.length}`);

  // Among the largest.
  const larger = others.filter((v) => v.guests > villa.guests).length;
  if (larger === 0) lines.push("Our largest house");
  else if (larger < 5) lines.push("Among our five largest houses");

  // The best value of its kind, per guest.
  const perGuest = (v: Villa) => (v.priceFrom ? v.priceFrom / v.guests : Infinity);
  const priced = all.filter((v) => v.archetype === villa.archetype && v.priceFrom);
  if (villa.priceFrom && priced.length > 1 && priced.every((v) => perGuest(villa) <= perGuest(v))) lines.push(`The best value per guest of any ${villa.archetype} house`);

  return lines.slice(0, 3);
};
