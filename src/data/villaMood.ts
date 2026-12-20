import whitePalms from "@/assets/villa-white-palms.jpg";
import armchairStairs from "@/assets/interior-armchair-stairs.jpg";
import type { Villa } from "@/data/villas";
import type { VillaProfile } from "@/data/villaProfiles";

/**
 * The mood photographs shared by every villa page: a white house among palms for the hero, a gallery in the same
 * spirit, and a sunlit interior behind "about the house". All from Unsplash, free to use under the Unsplash License (no attribution required;
 * credited here).
 */

export interface MoodPhoto {
  src: string;
  caption: string;
  credit: string;
}

export const villaHeroPhoto: MoodPhoto = { src: whitePalms, caption: "White walls, palms and shade", credit: "Jonas Allert, Unsplash" };

// The gallery: photographs Unsplash relates to the hero's (white walls, courtyards, palms, warm light), free under
// the Unsplash License and served from Unsplash's own image CDN at a size fit for the viewer.
const unsplash = (id: string, caption: string, by: string): MoodPhoto => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1800&q=80`,
  caption,
  credit: `${by}, Unsplash`,
});

export const villaGallery: MoodPhoto[] = [
  unsplash("photo-1759694075878-59ad997554c4", "A palm rising through the courtyard", "@jonathan_rthg"),
  unsplash("photo-1672170470731-409dc3ea9163", "The courtyard, its fountain and palms", "@sebvergara30"),
  unsplash("photo-1646307812457-e76a47171dfa", "White walls behind the palm fronds", "@mertkahveci"),
  unsplash("photo-1788929897735-df7df6423049", "Arched windows over the garden", "@chonky_films"),
  unsplash("photo-1580957915451-228a51433447", "White façades against the sky", "@brunxs"),
  unsplash("photo-1668447706546-03a8e1cba427", "The stair up to the terrace", "@kurokami04"),
  unsplash("photo-1584603327310-7f4650489dc0", "Palms against the morning light", "@matthiasmeierkoch"),
  unsplash("photo-1783624727880-992e117a6b26", "Palms over the house at sunset", "@anbb"),
  unsplash("photo-1665007010851-06bdb1a310b8", "Arcades in the shade of a palm", "@hernan_agf"),
  unsplash("photo-1456376450599-2022ba7e09bb", "Lime-washed walls and painted frames", "@randomlies"),
  unsplash("photo-1758683132917-dc64c21a2ddc", "Arched windows around the courtyard", "@beninoph"),
  unsplash("photo-1616199804270-98963bb96d51", "Looking up from the patio", "@simonweisser"),
];

export const villaInteriorPhoto: MoodPhoto ={ src: armchairStairs, caption: "An armchair by the stone stairs", credit: "Jason Wang, Unsplash" };

const INTERIOR = /living|lounge|salon|sitting|interior|library|kitchen|bedroom|suite|fireplace|fireside|room/i;

/**
 * The photographs a villa page shows. A house with its own photo shoot (`villa.gallery`) shows only its own
 * pictures: the profile's chosen hero first, then the photos the profile captions, its moments, and the rest
 * of the shoot; behind "about the house", a captioned interior. Without a verified shoot, it uses that villa's own
 * declared image rather than borrowing another property's photographs.
 */
export const villaPhotos = (villa: Villa, profile?: VillaProfile): { hero: string; gallery: MoodPhoto[]; interior: string; real: boolean } => {
  const shoot = villa.gallery ?? [];
  if (shoot.length < 2) {
    // Never substitute another house’s photography. Use the villa’s own declared image until a verified shoot exists.
    const ownPhoto: MoodPhoto = { src: villa.image || villaHeroPhoto.src, caption: villa.name, credit: villa.name };
    return { hero: ownPhoto.src, gallery: [ownPhoto], interior: ownPhoto.src, real: false };
  }

  const captioned = [...(profile?.architecture ?? []), ...(profile?.amenities ?? [])].filter((p) => shoot[p.i]);
  const captions = new Map(captioned.map((p) => [p.i, p.caption]));
  const heroAt = profile?.hero !== undefined && shoot[profile.hero] ? profile.hero : 0;
  const order = [heroAt, ...captioned.map((p) => p.i), ...(profile?.moments ?? []), ...shoot.keys()].filter((i, at, list) => shoot[i] && list.indexOf(i) === at);
  const inside = captioned.find((p) => p.i !== heroAt && INTERIOR.test(p.caption)) ?? captioned.find((p) => p.i !== heroAt);

  return {
    hero: shoot[heroAt],
    gallery: order.map((i) => ({ src: shoot[i], caption: captions.get(i) ?? "", credit: villa.name })),
    interior: shoot[inside?.i ?? order[1]],
    real: true,
  };
};
