import { TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import { Text, cn } from "@/design-system";
import { composerPhotos } from "@/data/composerPhotos";
import { villas } from "@/data/villas";
import { countries } from "@/lib/search";

/**
 * What the search offers the moment it opens, before anything is written. It is Unsplash's own menu, with our
 * content: sections each with a heading, then pills that wrap: Recent searches (with "Clear"), Trending
 * searches (the arrow), Feelings (pills that carry a photograph, as Unsplash's topics do) and Places.
 * Choosing one writes it on the line, so the villas that fit follow as if it had been typed.
 */

// Full-sentence natural prompts that demonstrate live parsing of mood, party, place, amenities, and budget.
const trending = [
  "Quiet week in Italy for two, private pool, under €15k",
  "Celebrate with 10 friends by the sea",
  "Secluded mountain chalet in Switzerland",
  "Slow family time in Italy with a garden",
  "Heal with my partner somewhere quiet",
  "A romantic escape by the sea in Greece",
];

// The feelings the hero's questions offer, each with its photograph (see `composerPhotos`).
const feelings = [
  { label: "Disappear", line: "I want to disappear" },
  { label: "Breathe", line: "I want to breathe" },
  { label: "Celebrate", line: "I want to celebrate" },
  { label: "Family time", line: "I want time with family" },
  { label: "Privacy", line: "I want privacy" },
  { label: "Romance", line: "I want romance" },
  { label: "Adventure", line: "I want adventure" },
] as const;

// The countries with the most houses, first.
const places = countries
  .map((c) => [c, villas.filter((v) => v.country === c).length] as const)
  .filter(([, n]) => n > 0)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 6)
  .map(([c]) => c);

// Pressing a pill keeps the line in focus, so the panel stays open under it.
const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault();

const pill = cn(
  "inline-flex h-10 animate-ds-rise items-center gap-2 overflow-hidden rounded-chip border border-ink/15 px-4 text-small text-ink-soft",
  "transition-colors duration-fast ease-ds-out hover:bg-ink/5 hover:text-ink",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
);

const Section = ({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) => (
  <section aria-label={title} className="flex flex-col gap-2">
    <div className="flex items-baseline gap-1.5">
      <Text as="h3" variant="small" weight="medium">
        {title}
      </Text>
      {aside}
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </section>
);

export interface HeroSuggestionsProps {
  /** The guest's last searches, newest first. */
  recent: string[];
  onClearRecent: () => void;
  /** Writes the line (the guest's own words, or one of ours). */
  onLine: (line: string) => void;
}

export const HeroSuggestions = ({ recent, onClearRecent, onLine }: HeroSuggestionsProps) => (
  // Unsplash's card, as wide as the line above it: a hairline and a soft lift on wide screens; on phones the sections fill the screen, bare.
  <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 sm:rounded-card sm:border sm:border-ink/15 sm:bg-canvas sm:p-4">
    {recent.length > 0 && (
      <Section
        title="Recent searches"
        aside={
          <>
            <span aria-hidden className="text-small text-ink-soft">
              ·
            </span>
            <button type="button" onMouseDown={keepFocus} onClick={onClearRecent} className="text-small text-ink-soft transition-colors duration-fast hover:text-ink">
              Clear
            </button>
          </>
        }
      >
        {recent.map((line) => (
          <button key={line} type="button" onMouseDown={keepFocus} onClick={() => onLine(line)} className={cn(pill, "max-w-full")}>
            <span className="truncate">{line}</span>
          </button>
        ))}
      </Section>
    )}

    <Section title="Try describing it">
      {trending.map((line) => (
        <button key={line} type="button" onMouseDown={keepFocus} onClick={() => onLine(line)} className={pill}>
          <TrendingUp aria-hidden className="size-4 shrink-0" strokeWidth={1.5} />
          {line}
        </button>
      ))}
    </Section>

    <Section title="Feelings">
      {feelings.map((f) => {
        const photo = composerPhotos[f.line];
        return (
          <button key={f.line} type="button" onMouseDown={keepFocus} onClick={() => onLine(f.line)} className={cn(pill, "gap-0 pl-0 pr-4")}>
            {photo && (
              // A detail photograph is a crop of a larger one: drawn in towards its subject (`zoom`).
              <span aria-hidden className="mr-3 block size-10 shrink-0 overflow-hidden bg-canvas-sunk">
                <img src={photo.src} alt="" loading="lazy" className="size-full object-cover" style={{ objectPosition: photo.pos, transform: photo.zoom ? `scale(${photo.zoom})` : undefined, transformOrigin: photo.pos }} />
              </span>
            )}
            {f.label}
          </button>
        );
      })}
    </Section>

    <Section title="Places">
      {places.map((c) => (
        <button key={c} type="button" onMouseDown={keepFocus} onClick={() => onLine(`Villas in ${c}`)} className={pill}>
          {c}
        </button>
      ))}
    </Section>
  </div>
);
