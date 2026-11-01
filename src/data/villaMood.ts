import whitePalms from "@/assets/villa-white-palms.jpg";
import armchairStairs from "@/assets/interior-armchair-stairs.jpg";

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
