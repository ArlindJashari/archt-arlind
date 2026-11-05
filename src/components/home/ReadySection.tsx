import { askLink } from "@/lib/features";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { photos } from "@/data/taste/imagery";
import { Button, cn } from "@/design-system";
import DesertScene from "./DesertScene";
import { Board, SectionIntro, r } from "./board";

const cardPhoto = photos.rockPool;

const checklist = ["Availability confirmed within 24 hours.", "Honest answers about every house.", "Local tips for the area, on request."];

// Chat bubbles on the phone: position inside a 490-unit scene centred in the card, width, tone.
const bubbles = [
  { x: 222, y: 114, w: 193, dark: true, text: "Good news: The Pine Path is free on your dates." },
  { x: 76, y: 177, w: 195, dark: false, text: "Can we walk to the beach from the house?" },
  { x: 175, y: 236, w: 239, dark: true, text: "Yes, a private path through the pines, five minutes." },
];

// The conversation plays out step by step: odd steps show a typing indicator, even steps the message.
// Each entry is how long (ms) the step lasts; the last one holds the full thread before it fades and replays.
const timeline = [600, 1100, 700, 1200, 700, 1300, 4200];
const fadeMs = 600;

const ChatBubbles = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [fading, setFading] = useState(false);
  const [inView, setInView] = useState(false);
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!inView) return;
    if (step < timeline.length - 1) {
      const t = setTimeout(() => setStep((s) => s + 1), timeline[step]);
      return () => clearTimeout(t);
    }
    // Thread complete: hold, fade out, then replay from the start.
    const hold = setTimeout(() => setFading(true), timeline[step]);
    const reset = setTimeout(() => {
      setFading(false);
      setStep(0);
    }, timeline[step] + fadeMs);
    return () => {
      clearTimeout(hold);
      clearTimeout(reset);
    };
  }, [inView, step]);

  const shown = reduced ? bubbles.length : Math.floor(step / 2);
  const typing = !reduced && step % 2 === 1 ? bubbles[Math.floor(step / 2)] : undefined;

  return (
    <div ref={ref} data-parallax-shift="64" className={cn("absolute inset-0 transition-opacity duration-slow ease-ds-out", fading && "opacity-0")}>
      {bubbles.slice(0, shown).map((b) => (
        <p
          key={b.text}
          className={cn("absolute font-medium shadow-float", !reduced && "animate-ds-pop", b.dark ? "origin-top-right bg-ink text-canvas" : "origin-top-left bg-canvas text-ink")}
          style={{ left: r(b.x), top: r(b.y), width: r(b.w), padding: `${r(8)} ${r(12)}`, borderRadius: r(12), fontSize: r(12), lineHeight: 1.2 }}
        >
          {b.text}
        </p>
      ))}
      {typing && (
        <span
          key={typing.text}
          className={cn("absolute flex animate-ds-pop items-center shadow-float", typing.dark ? "origin-top-right bg-ink text-canvas" : "origin-top-left bg-canvas text-ink")}
          // Dark (our) messages sit right-aligned, so their indicator hugs the bubble's right edge.
          style={{ top: r(typing.y), ...(typing.dark ? { left: `calc(${r(typing.x + typing.w)} - ${r(52)})` } : { left: r(typing.x) }), width: r(52), height: r(30), padding: `0 ${r(12)}`, gap: r(4), borderRadius: r(12) }}
        >
          {[0, 150, 300].map((d) => (
            <span key={d} className="animate-ds-typing rounded-full bg-current" style={{ width: r(6), height: r(6), animationDelay: `${d}ms` }} />
          ))}
        </span>
      )}
    </div>
  );
};

/** "Ready": planning your stay with us. Matches the reference at both its tablet and desktop layouts. */
const ReadySection = () => (
  <Board>
    <SectionIntro label="Ready">
      Plan your stay with confidence — <span className="text-ink/70">from the right villa to every detail of your days there.</span>
    </SectionIntro>

    {/* Two cards then the text below 1200px; three columns (photo, phone, text) above. */}
    <div className="mt-[calc(42*var(--r))] grid gap-[calc(8*var(--r))] md:grid-cols-[442fr_490fr] min-[1200px]:grid-cols-[414fr_462fr_476fr]">
      <Link to="/collections" className="group relative block overflow-hidden" style={{ height: r(360), borderRadius: r(24) }}>
        <img data-parallax src={cardPhoto.src} alt={cardPhoto.alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" style={{ objectPosition: cardPhoto.pos }} />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-deep/60 to-transparent" />
        <p className="absolute font-medium text-on-image" style={{ left: r(24), bottom: r(28), fontSize: r(20), letterSpacing: "-0.03em", maxWidth: `min(${r(300)}, calc(100% - ${r(110)}))` }}>
          See the villas in our collection.
        </p>
        <span className="absolute grid place-items-center rounded-full bg-canvas text-ink" style={{ right: r(24), bottom: r(24), width: r(42), height: r(42) }}>
          <ArrowUpRight style={{ width: r(16), height: r(16) }} />
        </span>
      </Link>

      <div aria-hidden className="relative overflow-hidden bg-canvas-sunk/60" style={{ height: r(360), borderRadius: r(24) }}>
        {/* The scene is drawn 490 units wide and centred, so narrower cards crop it evenly. */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2" style={{ width: r(490) }}>
          <div className="absolute bg-ink" data-parallax-shift="36" style={{ left: r(90), top: r(24), width: r(310), height: r(650), borderRadius: r(48), padding: r(9) }}>
            <div className="relative size-full overflow-hidden" style={{ borderRadius: r(40) }}>
              <DesertScene />
              <span className="absolute left-1/2 -translate-x-1/2 rounded-full bg-ink" style={{ top: r(10), width: r(90), height: r(26) }} />
            </div>
          </div>
          <ChatBubbles />
        </div>
      </div>

      <div className="mt-[calc(34*var(--r))] md:col-span-2 min-[1200px]:col-span-1 min-[1200px]:ml-[calc(34*var(--r))] min-[1200px]:mt-0 min-[1200px]:pt-[calc(70*var(--r))]">
        <p className="max-w-[calc(500*var(--r))] font-medium" style={{ fontSize: r(18), lineHeight: 1.3, letterSpacing: "-0.03em" }}>
          Real people who know the villas answer you, from the first question to the day you arrive, usually within 24 hours.
        </p>

        <ul className="flex flex-col" style={{ marginTop: r(24), gap: r(8) }}>
          {checklist.map((item) => (
            <li key={item} className="flex items-center font-medium text-ink/70" style={{ gap: r(8), fontSize: r(16), lineHeight: 1.3, letterSpacing: "-0.03em" }}>
              <Check aria-hidden className="shrink-0 text-ink" strokeWidth={2} style={{ width: r(16), height: r(16) }} />
              {item}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1" style={{ marginTop: r(24) }}>
          <Button asChild shape="pill">
            <Link to="/contact">Plan my stay</Link>
          </Button>
          <Button asChild shape="pill" size="icon">
            <Link to={askLink.to} aria-label={askLink.label}>
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  </Board>
);

export default ReadySection;
