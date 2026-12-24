import type { ReactNode } from "react";
import { Text, cn } from "@/design-system";
import { villas } from "@/data/villas";
import { countries } from "@/lib/search";

/**
 * What the search offers the moment it opens, before anything is written: two short groups, never more. First the
 * guest's last searches or, on a first visit, three lines that show how much one can say; then a few places.
 * Feelings are left to the quiz and to the Tastes section below it. Choosing one writes it on the line, so the
 * villas that fit follow as if it had been typed.
 */

// Each shows a different way in: a group, a family, a kind of house. The empty line already shows one for two.
const examples = ["Celebrate with 10 friends by the sea", "Slow family time in Italy with a garden", "Secluded mountain chalet in Switzerland"];

const MAX_RECENT = 3;

// The countries with the most houses, first.
const places = countries
  .map((c) => [c, villas.filter((v) => v.country === c).length] as const)
  .filter(([, n]) => n > 0)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 4)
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
  <div className="mx-auto flex w-full max-w-xl flex-col gap-6 max-sm:pt-3 sm:rounded-card sm:border sm:border-ink/15 sm:bg-canvas sm:p-4">
    {recent.length > 0 ? (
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
        {recent.slice(0, MAX_RECENT).map((line) => (
          <button key={line} type="button" onMouseDown={keepFocus} onClick={() => onLine(line)} className={cn(pill, "max-w-full")}>
            <span className="truncate">{line}</span>
          </button>
        ))}
      </Section>
    ) : (
      <Section title="Try something like">
        {examples.map((line) => (
          <button key={line} type="button" onMouseDown={keepFocus} onClick={() => onLine(line)} className={pill}>
            {line}
          </button>
        ))}
      </Section>
    )}

    <Section title="Places">
      {places.map((c) => (
        <button key={c} type="button" onMouseDown={keepFocus} onClick={() => onLine(`Villas in ${c}`)} className={pill}>
          {c}
        </button>
      ))}
    </Section>
  </div>
);
