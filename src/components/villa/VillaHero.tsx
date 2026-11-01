import type { ReactNode } from "react";
import type { Villa } from "@/data/villas";
import sunlitRoom from "@/assets/villa-hero-sofa.jpg";
import { Text, cn } from "@/design-system";

/**
 * The villa page's opening, set like an interiors poster in daylight: a sunlit room full screen (leaf shadows on
 * a warm wall, the sofa low in the frame), the address at the top left and the place, wide-spaced, at the top
 * right. A hairline runs down the picture a little left of centre; the words start at it, each line of them on a
 * hairline across the full width ("01.", the name in thin type, "02.", the house in a sentence).
 *
 * The photograph is a placeholder from a reference board: clear its rights, or replace it, before launch.
 */

/** Words into (at most) `count` lines, broken where the longest line is shortest: "The Concrete / Poet." */
const toLines = (text: string, count: number): string[] => {
  const words = text.split(/\s+/);
  if (count <= 1 || words.length <= 1) return [text];
  let best = [text];
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), ...toLines(words.slice(i).join(" "), count - 1)];
    const longest = (ls: string[]) => Math.max(...ls.map((l) => l.length));
    if (longest(lines) < longest(best)) best = lines;
  }
  return best;
};

/** One line of the poster: on its hairline, across the picture's full width, starting at the vertical rule. */
const Line = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("border-b border-ink/15 pl-[calc(var(--split)+0.5rem)] pr-gutter", className)}>{children}</div>
);

export const VillaHero = ({ villa }: { villa: Villa }) => {
  const title = toLines(`${villa.name}.`, villa.name.split(/\s+/).length > 1 ? 2 : 1);
  const copy = toLines(villa.shortDescription, villa.shortDescription.length > 90 ? 3 : 2);

  return (
    // The whole screen, edge to edge, running up under the transparent navbar.
    <section className="-mt-[var(--ds-nav-h)]">
      <div className="relative isolate flex flex-col overflow-hidden bg-canvas text-ink [--split:var(--ds-gutter)] md:[--split:44%]" style={{ height: "100svh", minHeight: "40rem" }}>
        {/* The room in daylight, drifting very slowly closer. */}
        <img src={sunlitRoom} alt="" className="absolute inset-0 -z-20 size-full object-cover motion-safe:animate-ds-drift" style={{ objectPosition: "50% 18%" }} />
        {/* A warm veil where the words sit, and along the top for the navbar. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-l from-canvas/55 via-canvas/20 to-transparent max-md:bg-gradient-to-b max-md:from-canvas/80 max-md:via-canvas/55" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-1/4 bg-gradient-to-b from-canvas/50 to-transparent" />

        {/* The vertical rule the words start at. */}
        <span aria-hidden className="absolute inset-y-0 -z-10 w-px bg-ink/15" style={{ left: "var(--split)" }} />

        {/* The top line: the address, and the place set wide like a mark. */}
        <div className="flex items-start justify-between gap-6 px-gutter" style={{ paddingTop: "calc(var(--ds-nav-h) + 1.5rem)" }}>
          <Text variant="caption" tone="soft">
            archtaste.com/villa/{villa.id}
          </Text>
          <div className="text-center">
            <Text as="p" variant="title" className="font-light uppercase" style={{ letterSpacing: "0.3em" }}>
              {villa.location}
            </Text>
            <Text as="p" variant="micro" className="mt-1 font-semibold uppercase" style={{ letterSpacing: "0.3em" }}>
              {villa.country}
            </Text>
          </div>
        </div>

        {/* The words, each line on its hairline. */}
        {/* Phones: high on the wall, above the sofa; wider screens: centred on the right of the rule. */}
        <div className="flex flex-1 flex-col pb-28 pt-8 max-md:justify-start md:justify-center md:pt-10">
          <h1 className="sr-only">{villa.name}</h1>
          <Line className="border-t pt-6">
            <Text as="span" variant="caption" tone="soft">
              01.
            </Text>
          </Line>
          {title.map((line, i) => (
            <Line key={line}>
              <Text
                as="span"
                aria-hidden
                variant="display-xl"
                className="block animate-ds-rise font-extralight md:whitespace-nowrap"
                style={{ lineHeight: 1.08, letterSpacing: "-0.035em", animationDelay: `${i * 80}ms` }}
              >
                {line}
              </Text>
            </Line>
          ))}
          <Line className="pt-8">
            <Text as="span" variant="caption" tone="soft">
              02.
            </Text>
          </Line>
          {/* Wide screens: a hairline under each line of the sentence. Phones: the sentence wraps as it needs to. */}
          {copy.map((line) => (
            <Line key={line} className="max-md:hidden">
              <Text as="p" variant="title" className="py-1.5 font-light" style={{ letterSpacing: "-0.01em" }}>
                {line}
              </Text>
            </Line>
          ))}
          <Line className="md:hidden">
            <Text as="p" variant="title" className="py-2 font-light" style={{ letterSpacing: "-0.01em" }}>
              {villa.shortDescription}
            </Text>
          </Line>
        </div>
      </div>
    </section>
  );
};
