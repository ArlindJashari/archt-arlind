import { Link } from "react-router-dom";
import type { Feeling } from "@/data/villas";
import { feelingIntro } from "@/data/feelingIntros";
import { filterVillas } from "@/lib/search";

/**
 * The hero's phone layout under the search pill, after Unsplash's mobile home: a strip of tabs (the feelings, the
 * current page underlined) and then a single-column feed, one feeling at a time. Each entry is a row with a round
 * crop of its photograph, its name and a line about it; the photograph edge to edge; and a row for the count and
 * the way in. Hidden from `sm` up, where the hero keeps its row of photograph cards.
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

const hairline = "border-[#1d1b19]/15 dark:border-[#f1ece6]/20";

/** Unsplash's category strip: one line that scrolls sideways, the current tab in full ink and underlined. */
export const HeroTabs = ({ vibes }: { vibes: HeroVibe[] }) => (
  <nav aria-label="Feelings" className={`no-scrollbar flex gap-6 overflow-x-auto border-b px-[var(--hero-edge)] sm:hidden ${hairline}`}>
    <span aria-current="page" className="relative shrink-0 py-3 text-[16px] font-semibold leading-6 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-current">
      Featured
    </span>
    {vibes.map((v) => (
      <Link key={v.id} to={`/collections?feeling=${v.id}`} className="shrink-0 py-3 text-[16px] font-medium leading-6 text-ink-soft transition-colors hover:text-[#1d1b19] dark:hover:text-[#f1ece6]">
        {v.name}
      </Link>
    ))}
  </nav>
);

/** One feeling per entry, photographs running to the screen's edges. */
export const HeroFeed = ({ vibes }: { vibes: HeroVibe[] }) => (
  <ul className="flex flex-col gap-6 pt-1 sm:hidden">
    {vibes.map((v, i) => {
      const to = `/collections?feeling=${v.id}`;
      const count = filterVillas({ feeling: v.id }).length;
      return (
        <li key={v.id}>
          <Link to={to} className="flex items-center gap-3 px-[var(--hero-edge)] py-3">
            <span className="size-10 shrink-0 overflow-hidden rounded-full bg-[#e2dbd2] dark:bg-[#2b2824]">
              <img src={v.image} alt="" className="size-full object-cover" style={{ objectPosition: v.pos }} loading="lazy" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[16px] font-semibold leading-5">{v.name}</span>
              <span className="block truncate text-[14px] leading-5 text-ink-soft">{feelingIntro[v.id]}</span>
            </span>
          </Link>
          <Link to={to} tabIndex={-1} aria-hidden className="block aspect-[4/5] overflow-hidden bg-[#e2dbd2] dark:bg-[#2b2824]">
            <img src={v.image} alt="" className="size-full object-cover" style={{ objectPosition: v.pos }} loading={i < 2 ? "eager" : "lazy"} />
          </Link>
          <div className="flex items-center justify-between gap-3 px-[var(--hero-edge)] pt-3">
            <span className="text-[14px] text-ink-soft">
              {count} {count === 1 ? "villa" : "villas"}
            </span>
            <Link
              to={to}
              className="inline-flex h-10 items-center rounded-md bg-[#1d1b19] px-4 text-[14px] font-semibold text-[#f1ece6] transition-opacity hover:opacity-80 dark:bg-[#f1ece6] dark:text-[#1d1b19]"
            >
              Explore villas
              <span className="sr-only"> for {v.name}</span>
            </Link>
          </div>
        </li>
      );
    })}
  </ul>
);
