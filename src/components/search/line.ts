import type { CSSProperties } from "react";
import type { Feeling } from "@/data/villas";

/**
 * The search line's measurements, shared by the home hero and every page that shows a search (Collections), so
 * the line sits at the same height, in the same size and spacing, wherever it appears. Sizes are in the hero's
 * board pixels (--ds-u, tokens.css).
 */

export const u = (n: number) => `calc(${n} * var(--ds-u))`;

// The line always reads "Today my soul is longing to ___": only the last word changes.
export const promptPrefix = "Today my soul is longing to";
export const promptWords: { word: string; feeling: Feeling }[] = [
  { word: "disappear", feeling: "disconnect" },
  { word: "disconnect", feeling: "disconnect" },
  { word: "unwind", feeling: "disconnect" },
  { word: "breathe", feeling: "nature" },
  { word: "wander", feeling: "nature" },
  { word: "reconnect", feeling: "nature" },
  { word: "heal", feeling: "privacy" },
  { word: "daydream", feeling: "inspired" },
  { word: "celebrate", feeling: "celebrate" },
  { word: "rest", feeling: "privacy" },
];

/** The length of the longest prompt, in letters: it sets the line's size at rest. */
export const longestPrompt = promptPrefix.length + 1 + Math.max(...promptWords.map((p) => p.word.length));

/**
 * The line's type, for a line of `chars` letters. Desktop: the viewport scale, capped so the line fits on one
 * line. A longer line shrinks with its length (to the floor: 26px, 20px on phones), then wraps. Needs a parent
 * with `container-type: inline-size`.
 */
export const lineStyle = (chars = longestPrompt): CSSProperties => ({
  fontSize: `max(var(--line-floor), min(${u(34)}, calc(100cqw / ${(chars * 0.45).toFixed(1)})))`,
  lineHeight: 1,
  letterSpacing: "-0.035em",
  ["--line-floor" as string]: "clamp(20px, 4cqw, 26px)",
});

/** From the top of the page to the top of the line: the hero's padding, its header and the gap under it. */
export const lineTop = `calc(${u(27)} + max(56px, ${u(56)}) + ${u(24)})`;
/** The hairline under the line, this far below it. */
export const hairlineOffset = u(10);
/** From the line to the bar of what is chosen. */
export const lineGap = u(28);
