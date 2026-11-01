import { useEffect, useRef } from "react";
import { feelingEmoji } from "@/data/feelingEmoji";
import type { Feeling } from "@/data/villas";

/**
 * A moment of the chosen feeling: as a mood is picked (or the page opens on one), a handful of its emoji are tossed
 * up from the two bottom corners, hang there a moment and slowly fall away, all within about four and a half seconds. Never in
 * the way: it takes no clicks, keeps clear of the centre where the villas are, removes itself when done, and stays
 * still for anyone who asks for reduced motion.
 */

const COUNT = 16;
const random = (min: number, max: number) => min + Math.random() * (max - min);

export const FeelingBurst = ({ feeling }: { feeling?: Feeling }) => {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current;
    if (!el || !feeling || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const set = feelingEmoji[feeling];
    const { innerWidth: w, innerHeight: h } = window;

    const flights = Array.from({ length: COUNT }, (_, i) => {
      const fromLeft = i % 2 === 0;
      const span = document.createElement("span");
      span.textContent = set[i % set.length];
      // Large, with a soft shadow so each one reads against photographs and the cream alike.
      span.style.cssText = `position:absolute;bottom:-3rem;${fromLeft ? "left" : "right"}:${random(2, 10)}vw;font-size:${random(2.2, 3.4)}rem;line-height:1;opacity:0;filter:drop-shadow(0 6px 10px rgb(0 0 0 / 0.18));will-change:transform,opacity`;
      el.append(span);

      // Tossed up and in toward the middle (quick), hung there drifting a little (most of the time), then a slow
      // fall as it fades (the last third). Each step eases on its own.
      const across = (fromLeft ? 1 : -1) * random(w * 0.08, w * 0.3);
      const rise = random(h * 0.35, h * 0.7);
      const turn = random(-40, 40);
      const duration = random(3400, 4200);
      const delay = (i >> 1) * 90;
      const out = "cubic-bezier(0.22, 1, 0.36, 1)";
      span.animate(
        [
          { transform: "translate(0, 0) scale(0.4) rotate(0deg)", opacity: 0, easing: out },
          { transform: `translate(${across * 0.75}px, ${-rise}px) scale(1.08) rotate(${turn * 0.6}deg)`, opacity: 1, offset: 0.22, easing: "ease-in-out" },
          { transform: `translate(${across * 0.9}px, ${-rise * 0.96}px) scale(1) rotate(${turn}deg)`, opacity: 1, offset: 0.62, easing: "ease-in" },
          { transform: `translate(${across}px, ${-rise * 0.8}px) scale(0.92) rotate(${turn * 1.3}deg)`, opacity: 0 },
        ],
        { duration, delay, fill: "forwards" }
      );
      // Gone once its flight is over, on a timer rather than the animation's finish event, which a background
      // tab may never send.
      return window.setTimeout(() => span.remove(), delay + duration + 50);
    });

    // A new mood mid-flight clears the old one at once.
    return () => {
      flights.forEach((t) => window.clearTimeout(t));
      el.replaceChildren();
    };
  }, [feeling]);

  return <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 z-overlay overflow-hidden" />;
};
