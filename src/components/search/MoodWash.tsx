import type { Feeling } from "@/data/villas";

/**
 * A collection's feeling as colour: its pastel (a mood token) washed in across the top of the page, behind the
 * header and the title, and faded into the page well before the villas. Fainter on the warm dark. It arrives
 * softly whenever the feeling changes, then breathes: slowly reaching a little further down and drawing back,
 * on a nine-second loop (still for anyone who asks for reduced motion).
 */
export const MoodWash = ({ feeling }: { feeling: Feeling }) => (
  <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[min(78svh,44rem)] animate-fade-in">
    <div
      className="size-full origin-top motion-safe:animate-ds-breathe"
      style={{ backgroundImage: `linear-gradient(to bottom, rgb(var(--ds-mood-${feeling}) / var(--ds-mood-strength)) 0%, rgb(var(--ds-mood-${feeling}) / calc(var(--ds-mood-strength) * 0.45)) 45%, transparent 100%)` }}
    />
  </div>
);
