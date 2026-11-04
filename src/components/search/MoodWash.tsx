import type { Feeling } from "@/data/villas";

/**
 * A collection's feeling as colour: its pastel (a mood token) washed in softly across the top of the page, behind
 * the header and the title, and faded into the page well before the villas. Fainter on the warm dark. It arrives
 * gently whenever the feeling changes, then keeps moving, calmly: the wash breathes (reaching further down and
 * drawing back), and a glow of the same colour wanders from side to side above it, so the light seems to shift.
 * Still for anyone who asks for reduced motion.
 */
export const MoodWash = ({ feeling }: { feeling: Feeling }) => {
  const mood = `var(--ds-mood-${feeling})`;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[min(78svh,44rem)] animate-fade-in overflow-hidden">
      <div
        className="size-full origin-top motion-safe:animate-ds-breathe"
        style={{ backgroundImage: `linear-gradient(to bottom, rgb(${mood} / var(--ds-mood-strength)) 0%, rgb(${mood} / calc(var(--ds-mood-strength) * 0.45)) 45%, transparent 100%)` }}
      />
      {/* The wandering glow: an ellipse of the same pastel, a little stronger at its heart, blurred soft. */}
      <div
        className="absolute -top-1/4 left-[10%] h-[85%] w-4/5 rounded-full blur-3xl motion-safe:animate-ds-wander"
        style={{ backgroundImage: `radial-gradient(closest-side, rgb(${mood} / calc(var(--ds-mood-strength) * 0.9)), transparent)` }}
      />
    </div>
  );
};
