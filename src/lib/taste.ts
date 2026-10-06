import { villas } from "@/data/villas";

import tasteMinimalZen from "@/assets/taste-minimal-zen.jpg";
import tasteMediterranean from "@/assets/taste-mediterranean.jpg";
import tasteModernStatement from "@/assets/taste-modern-statement.jpg";
import tasteNature from "@/assets/taste-nature.jpg";
import tasteSculptural from "@/assets/taste-sculptural.jpg";
import tasteArtHouse from "@/assets/taste-art-house.jpg";
import tasteFamily from "@/assets/taste-family.jpg";
import tasteSecluded from "@/assets/taste-secluded.jpg";

const stockImages: Record<string, string> = {
  "Minimal Zen": tasteMinimalZen,
  "Mediterranean Soul": tasteMediterranean,
  "Modern Statement": tasteModernStatement,
  "Nature Immersion": tasteNature,
  "Sculptural Escape": tasteSculptural,
  "Art House Living": tasteArtHouse,
  "Family Sanctuary": tasteFamily,
  "Secluded Luxury": tasteSecluded,
};

export const getTasteVillas = (name: string) => {
  const fits = villas.filter((v) => v.archetype === name || v.secondaryArchetype === name);
  const matches = [...fits.filter((v) => v.archetype === name), ...fits.filter((v) => v.archetype !== name)];
  return { matches, cover: matches[0] };
};

export const getTasteImage = (name: string) => getTasteVillas(name).cover?.image ?? stockImages[name];
