import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "../cn";

export interface HandNoteProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  children: string;
  /** Where the drawn arrow points from the words: it curls out of the note toward what it is about. */
  arrow?: "down-left" | "down-right" | "up-left" | "up-right";
  /** The arrow before the words (left of them) instead of after. */
  arrowFirst?: boolean;
  /** A slight turn, as written by hand (deg). */
  turn?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * A note written in a margin, in the home hero's hand: a few words in light grey handwriting (font-hand, its one
 * weight), a little tilted, with the same looped, drawn arrow curling toward what it points at. For playful asides
 * beside photographs and lines, never for content people need.
 */
export const HandNote = ({ children, arrow, arrowFirst, turn = -4, className, style, ...props }: HandNoteProps) => {
  const svg = arrow && (
    // Drawn as on the home hero (a small loop, then a curl up and to the right); mirrored and flipped for the rest.
    <svg
      viewBox="0 0 90 56"
      fill="none"
      aria-hidden
      className={cn("h-[1.9em] w-auto shrink-0 overflow-visible text-ink-subtle/60", arrow.endsWith("left") && "-scale-x-100", arrow.startsWith("down") && "-scale-y-100")}
    >
      <path d="M6 50 C 10 34, 22 26, 36 28 C 48 30, 50 40, 42 42 C 34 44, 34 30, 46 20 C 56 12, 70 9, 84 8" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M74 2 L85 8 L75 15" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <div
      className={cn("pointer-events-none flex items-center gap-1.5 font-hand font-normal leading-none text-ink-subtle/80", arrowFirst && "flex-row-reverse", className)}
      // The home hero's size: in step with the page's board unit, between 16 and 23px.
      style={{ fontSize: "clamp(16px, calc(var(--ds-u) * 11.5), 23px)", rotate: `${turn}deg`, ...style }}
      {...props}
    >
      <span className="whitespace-pre-line leading-[1.1]">{children}</span>
      {svg}
    </div>
  );
};
