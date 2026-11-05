import { photos, type Photo, type PhotoId } from "@/data/taste/imagery";

/**
 * A photograph for every answer the hero's questions offer (see `HeroComposer`), so each pill shows what it means:
 * the feeling, the place, who is coming, the season, the house. Most are the quiz's own photographs (`imagery.ts`);
 * where none fits (a lake, the seasons, Christmas) the photograph is from Unsplash, free under the Unsplash License
 * and served from Unsplash's image CDN, small, as a pill needs.
 */

const unsplash = (id: string, alt: string, pos = "50% 50%"): Photo => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=480&q=70`,
  alt,
  pos,
});

const local = (id: PhotoId): Photo => photos[id];

export const composerPhotos: Record<string, Photo> = {
  // Feeling
  "I want to disappear": local("desertNight"),
  "I want to breathe": local("mountainPool"),
  "I want to celebrate": local("tuscanDusk"),
  "I want time with family": local("earthCourtyard"),
  "I want privacy": local("rockPool"),
  "I want romance": local("seaBedroom"),
  "I want adventure": local("safariTent"),

  // Where
  "by the sea": local("seaHorizon"),
  "in the mountains": local("mountainRidges"),
  "by a lake": unsplash("photo-1613005353262-ee61a1fafcf4", "A wooden dock on a still lake"),
  "in the countryside": local("cypressFields"),
  "near a town": local("archway"),
  anywhere: local("cliffHouse"),

  // Who
  "just me": local("slowAfternoon"),
  "just the two of us": local("bedLinen"),
  "for 4": local("aerialPool"),
  "for 6": local("dinnerTable"),
  "for 10": local("tuscanDusk"),

  // When
  "this winter": unsplash("photo-1510798831971-661eb04b3739", "A timber house among snowy pines"),
  "in spring": unsplash("photo-1783248767412-8bd4951f265f", "A house hung with wisteria and spring blossom"),
  "next summer": local("whitewashTerrace"),
  "at Christmas": unsplash("photo-1544428000-5b622c57fcd4", "Presents under a Christmas tree by the fire"),

  // Purpose (as the quiz shows them)
  "to rest": local("slowAfternoon"),
  "to explore": local("archway"),
  "for wellness": local("gardenLounge"),
  "for adventure": local("jungleDeck"),

  // Style
  "a minimalist house": local("shojiWindow"),
  "a traditional house": local("tuscanDusk"),
  "a contemporary house": local("rockBrutalist"),
  "an organic house": local("curvedCourt"),

  // Interior
  "natural interiors": local("zenRoom"),
  "rustic interiors": local("fireside"),
  "refined modern interiors": local("familyLoft"),
  "eclectic interiors": local("artRoom"),

  // Stay
  "a villa of our own": local("olivePool"),
  "a chalet": unsplash("photo-1613358024823-357ede526cc3", "A timber chalet in the snow under a blue sky"),
  "a farmhouse": local("cypressFields"),
  "an architectural landmark": local("cantilever"),

  // Must-have
  "with a private pool": local("aerialPool"),
  "with a spa": local("rockPool"),
  "with a view": local("mountainPool"),
  "with beautiful architecture": local("floatingStair"),
};
