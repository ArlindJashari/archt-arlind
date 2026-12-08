import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Feeling } from "@/data/villas";
import { filterVillas } from "@/lib/search";

/**
 * The hero's phone layout under the search pill, after Unsplash's mobile home: a strip of tabs (the feelings, the
 * current page underlined) and then a single-column feed, one feeling at a time. Each entry is the photograph edge
 * to edge, then its name and count with an arrow. The whole entry is the link. Hidden from `sm` up, where the hero keeps its row of photograph cards.
 *
 * Measures come from the hero's own custom properties: --hero-edge is the side padding of the hero's content. These
 * run the full width of the screen (the hero's vibe wrapper pulls out to the edges on phones), so each pads itself.
 */

export interface HeroVibe {
  id: Feeling;
  name: string;
  image: string;
  pos?: string;
}

const hairline = "border-[#000000]/15 dark:border-[#fffef7]/20";

/** Unsplash's category strip: one line that scrolls sideways, the current tab in full ink and underlined. */
export const HeroTabs = ({ vibes }: { vibes: HeroVibe[] }) => (
  <nav aria-label="Feelings" className={`no-scrollbar flex gap-6 overflow-x-auto overflow-y-hidden overscroll-x-contain border-b px-[var(--hero-edge)] sm:hidden ${hairline}`}>
    <span aria-current="page" className="relative shrink-0 py-3 text-[16px] font-semibold leading-6 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-current">
      Featured
    </span>
    {vibes.map((v) => (
      <Link key={v.id} to={`/collections?feeling=${v.id}`} className="shrink-0 py-3 text-[16px] font-medium leading-6 text-ink-soft transition-colors hover:text-[#000000] dark:hover:text-[#fffef7]">
        {v.name}
      </Link>
    ))}
  </nav>
);

/** One feeling per entry, photographs running to the screen's edges: its name and count under it, nothing more. */
export const HeroFeed = ({ vibes }: { vibes: HeroVibe[] }) => (
  <ul className="flex flex-col gap-6 pt-1 sm:hidden">
    {vibes.map((v, i) => {
      const count = filterVillas({ feeling: v.id }).length;
      return (
        <li key={v.id}>
          <Link to={`/collections?feeling=${v.id}`} className="block text-ink">
            <span className="block aspect-[4/3] overflow-hidden bg-canvas-sunk">
              <img src={v.image} alt="" className="size-full object-cover" style={{ objectPosition: v.pos }} loading={i < 2 ? "eager" : "lazy"} />
            </span>
            <span className="flex items-center justify-between gap-4 px-[var(--hero-edge)] py-4">
              <span className="min-w-0">
                <span className="block truncate text-title">{v.name}</span>
                <span className="block text-small text-ink-soft">
                  {count} {count === 1 ? "villa" : "villas"}
                </span>
              </span>
              <ArrowRight aria-hidden className="size-6 shrink-0" strokeWidth={1.25} />
            </span>
          </Link>
        </li>
      );
    })}
  </ul>
);
