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
 * A note written in a margin: a few words in grey handwriting (font-hand), a little tilted, with a drawn arrow
 * curling toward what it points at. For playful asides beside photographs and lines, never for content people need.
 */
export const HandNote = ({ children, arrow, arrowFirst, turn = -4, className, style, ...props }: HandNoteProps) => {
  const svg = arrow && (
    // Drawn going down and curling right; mirrored and flipped for the other directions.
    <svg
      viewBox="0 0 40 48"
      fill="none"
      aria-hidden
      className={cn("h-[1.9em] w-auto shrink-0 overflow-visible text-ink-subtle", arrow.endsWith("left") && "-scale-x-100", arrow.startsWith("up") && "-scale-y-100")}
    >
      <path d="M8 2 C 2 14, 4 30, 16 38 C 22 42, 30 42, 36 40" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M29 34 L36 40 L28 44" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <div className={cn("pointer-events-none flex items-center gap-1 font-hand leading-[1.05] text-ink-soft", arrowFirst && "flex-row-reverse", className)} style={{ rotate: `${turn}deg`, ...style }} {...props}>
      <span className="whitespace-pre-line">{children}</span>
      {svg}
    </div>
  );
};
