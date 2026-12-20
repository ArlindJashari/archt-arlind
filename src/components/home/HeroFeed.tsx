import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Feeling } from "@/data/villas";
import { feelingIntro } from "@/data/feelingIntros";
import { filterVillas } from "@/lib/search";

/**
 * The hero's layout below `lg`, after Airbnb's carousels, one feeling after another: its name with a line about it
 * and a round arrow to the whole collection, then one row of its villas that scrolls sideways and snaps. Hidden from
 * `lg` up, where the hero keeps its row of photograph cards.
 *
 * Measures come from the hero's own custom properties: --hero-edge is the side padding of the hero's content. The
 * rows run the full width of the screen (the hero's vibe wrapper pulls out to the edges), so each pads itself.
 */

export interface HeroVibe {
  id: Feeling;
  name: string;
  image: string;
  pos?: string;
}

// Villas shown in a feeling's row; the arrow opens the rest.
const PER_ROW = 8;

export const HeroFeed = ({ vibes }: { vibes: HeroVibe[] }) => (
  <div className="flex flex-col gap-8 pt-6 lg:hidden">
    {vibes.map((v) => {
      const villas = filterVillas({ feeling: v.id });
      if (!villas.length) return null;
      const to = `/collections?feeling=${v.id}`;
      return (
        <section key={v.id} aria-labelledby={`hero-feeling-${v.id}`}>
          <div className="flex items-start justify-between gap-4 px-[var(--hero-edge)]">
            <div className="min-w-0">
              <h2 id={`hero-feeling-${v.id}`} className="font-sans text-title font-semibold">
                {v.name}
              </h2>
              <p className="mt-1 text-small text-ink-soft">{feelingIntro[v.id]}</p>
            </div>
            <Link to={to} aria-label={`All ${villas.length} villas for ${v.name}`} className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-ink/[0.06] transition-colors duration-fast hover:bg-ink/10">
              <ArrowRight aria-hidden className="size-5" strokeWidth={1.5} />
            </Link>
          </div>
          <ul data-lenis-prevent className="no-scrollbar mt-4 flex snap-x snap-mandatory scroll-px-[var(--hero-edge)] gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-[var(--hero-edge)] pb-1">
            {villas.slice(0, PER_ROW).map((villa, i) => (
              <li key={villa.id} className="w-[62vw] max-w-xs shrink-0 snap-start sm:w-[34vw]">
                <Link to={`/villa/${villa.id}`} className="block text-ink">
                  <span className="block aspect-[4/5] overflow-hidden bg-canvas-sunk">
                    <img src={villa.image} alt="" className="size-full object-cover" loading={i < 2 ? "eager" : "lazy"} />
                  </span>
                  <span className="mt-3 block truncate text-body font-semibold">{villa.name}</span>
                  <span className="block truncate text-small text-ink-soft">
                    {villa.location}, {villa.country}
                  </span>
                  <span className="mt-0.5 block truncate text-small">{villa.priceFrom ? `From €${villa.priceFrom.toLocaleString()} / week` : "Price on request"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      );
    })}
  </div>
);
