import type { ReactNode } from "react";

/**
 * Words that show what they name. Where the villa's text mentions something one of its own photographs shows
 * ("the lake", "the terrace", "a pool"), a small capsule of that photograph sits right after the word, in the line.
 * Pointing at it draws the capsule in closer and lifts a larger preview with its caption above it; pressing it opens the
 * photograph full screen. Only the house's own captioned photographs are used, so what is seen is the house itself,
 * and each photograph appears once on the page.
 */

export interface WordPhoto {
  src: string;
  caption: string;
}

// Words too common to stand for a photograph.
const STOP = new Set(["with", "from", "into", "onto", "over", "under", "among", "room", "house", "home", "light", "lit", "the", "and", "for", "each", "every", "their", "your", "made", "long", "low", "high", "open", "large", "little", "small", "private", "view"]);
// One word for the same thing ("dinners in the shade" and the "Pergola dining" photograph).
const ALIAS: Record<string, string> = { dinner: "dining", diner: "dining", pinewood: "pin", lawn: "garden", cellar: "wine" };

/** A word reduced to what it names: lower case, letters only, without a plural or final e ("terraces" → "terrac"). */
const stem = (word: string) => {
  const s = word.toLowerCase().replace(/[^a-z]/g, "").replace(/s$/, "").replace(/e$/, "");
  return ALIAS[s] ?? s;
};
const meaningful = (word: string) => word.replace(/[^a-z]/gi, "").length >= 4 && !STOP.has(word.toLowerCase().replace(/[^a-z]/g, ""));

/** For the page: remembers which photographs were already shown, so each appears beside one word only. */
export const photoWords = (photos: WordPhoto[], onOpen: (index: number) => void) => {
  // What each photograph is of: its caption's last word ("Salt-water pool" is a pool, "French doors to the lake"
  // the lake), so a passing word ("water's", "indoor") never claims it.
  const keys = photos.map((p) => new Set(p.caption.split(/[\s-]+/).filter(meaningful).slice(-1).map(stem)));
  const used = new Set<number>();

  /** The text with up to `max` of its words carrying their photograph. */
  return (text: string, max = 2): ReactNode[] => {
    let placed = 0;
    return text.split(/(\s+)/).map((token, t) => {
      if (placed >= max || !token.trim()) return token;
      const [, lead, core, trail] = token.match(/^([^A-Za-z]*)([A-Za-z'-]*[A-Za-z])?(.*)$/) ?? [];
      if (!core || !meaningful(core)) return token;
      const key = stem(core);
      const index = keys.findIndex((k, i) => !used.has(i) && k.has(key));
      if (index < 0) return token;
      used.add(index);
      placed++;
      return (
        <span key={t}>
          {lead}
          <PhotoWord word={core} photo={photos[index]} onOpen={() => onOpen(index)} />
          {trail}
        </span>
      );
    });
  };
};

const PhotoWord = ({ word, photo, onOpen }: { word: string; photo: WordPhoto; onOpen: () => void }) => (
  <span className="relative whitespace-nowrap">
    {word}
    <button
      type="button"
      onClick={onOpen}
      aria-label={`See it: ${photo.caption}`}
      className="peer relative ml-[0.22em] inline-block h-[0.9em] w-[1.6em] -translate-y-[0.05em] overflow-hidden rounded-full align-middle ring-1 ring-on-deep/25 transition-shadow duration-base ease-ds-out hover:ring-on-deep/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-deep"
    >
      <img src={photo.src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-slow ease-ds-out [button:hover>&]:scale-125" />
    </button>
    {/* The larger look, lifted above the word while the capsule is pointed at (screens with a pointer only). */}
    <span
      aria-hidden
      className="pointer-events-none absolute bottom-[calc(100%+0.6rem)] left-full z-20 w-56 -translate-x-1/2 translate-y-2 scale-95 rounded-tile bg-night p-1.5 text-left normal-case tracking-normal opacity-0 shadow-float transition-[opacity,transform] duration-base ease-ds-out peer-hover:translate-y-0 peer-hover:scale-100 peer-hover:opacity-100 peer-focus-visible:translate-y-0 peer-focus-visible:scale-100 peer-focus-visible:opacity-100 max-md:hidden"
    >
      <img src={photo.src} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-[calc(var(--ds-radius-tile)-6px)] object-cover" />
      <span className="block px-1 pb-0.5 pt-2 text-caption font-normal text-on-deep/80">{photo.caption}</span>
    </span>
  </span>
);
