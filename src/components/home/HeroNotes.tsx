import { cn } from "@/design-system";

/**
 * Two notes scribbled in the hero's margin, just under the line, each with a drawn arrow curling up to it: one says
 * the line takes anything, the other that a tap starts a few questions. In grey handwriting, a little tilted, each on
 * one short line so it fits the gap above the vibe row. They arrive after the line and step away as soon as it is
 * touched. Wide screens only: on a phone the line is the page.
 */

// A loose, hand-drawn arrow: a small loop, then a curl up and to the right ending in an open head (90 x 56 box).
const Arrow = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 90 56" fill="none" aria-hidden className={cn("h-[1.9em] w-auto shrink-0 overflow-visible", className)}>
    <path d="M6 50 C 10 34, 22 26, 36 28 C 48 30, 50 40, 42 42 C 34 44, 34 30, 46 20 C 56 12, 70 9, 84 8" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M74 2 L85 8 L75 15" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Note = ({ children, side, delay }: { children: string; side: "left" | "right"; delay: number }) => (
  <div
    // Each arrow on the note's outer end, so the two rise toward the line from either side and never meet.
    className={cn("absolute top-full flex animate-fade-in items-end gap-1.5 opacity-0", side === "left" ? "left-[9%] flex-row-reverse" : "right-[7%]")}
    style={{ animationDelay: `${delay}s`, animationFillMode: "forwards" }}
  >
    <p className={cn("whitespace-nowrap font-hand leading-none text-ink-subtle/80", side === "left" ? "-rotate-[4deg]" : "rotate-[3deg]")}>{children}</p>
    {/* Rising from the words up to the line: as drawn on the left, mirrored on the right. */}
    <Arrow className={cn("-translate-y-[0.55em] text-ink-subtle/60", side === "right" && "-scale-x-100")} />
  </div>
);

export const HeroNotes = ({ show }: { show: boolean }) => (
  <div
    aria-hidden
    className={cn("pointer-events-none absolute inset-x-0 top-0 h-full transition-opacity duration-base ease-ds-out max-md:hidden", show ? "opacity-100" : "opacity-0")}
    style={{ fontSize: "clamp(16px, calc(var(--ds-u) * 11.5), 23px)" }}
  >
    <Note side="left" delay={1.4}>
      type anything, in your own words
    </Note>
    <Note side="right" delay={1.9}>
      …or tap, and we'll ask you a few questions
    </Note>
  </div>
);
