import { askLink } from "@/lib/features";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { photos } from "@/data/taste/imagery";
import { Button, Container, Section, SectionHeader, Text, cn } from "@/design-system";
import DesertScene from "./DesertScene";

// One unit of the phone scene, set where it is drawn.
const r = (n: number) => `calc(${n} * var(--r))`;

const cardPhoto = photos.rockPool;

const checklist = ["Availability confirmed within 24 hours.", "Straight answers about each house.", "Local tips if you ask for them."];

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
          className={cn("absolute shadow-float", !reduced && "animate-ds-pop", b.dark ? "origin-top-right bg-ink text-canvas" : "origin-top-left bg-canvas text-ink")}
          style={{ left: r(b.x), top: r(b.y), width: r(b.w), padding: `${r(8)} ${r(12)}`, borderRadius: 0, fontSize: r(12), lineHeight: 1.2 }}
        >
          {b.text}
        </p>
      ))}
      {typing && (
        <span
          key={typing.text}
          className={cn("absolute flex animate-ds-pop items-center shadow-float", typing.dark ? "origin-top-right bg-ink text-canvas" : "origin-top-left bg-canvas text-ink")}
          // Dark (our) messages sit right-aligned, so their indicator hugs the bubble's right edge.
          style={{ top: r(typing.y), ...(typing.dark ? { left: `calc(${r(typing.x + typing.w)} - ${r(52)})` } : { left: r(typing.x) }), width: r(52), height: r(30), padding: `0 ${r(12)}`, gap: r(4), borderRadius: 0 }}
        >
          {[0, 150, 300].map((d) => (
            <span key={d} className="animate-ds-typing rounded-full bg-current" style={{ width: r(6), height: r(6), animationDelay: `${d}ms` }} />
          ))}
        </span>
      )}
    </div>
  );
};

/** Planning a stay with us: a way into the collection, how we answer, and what to expect. */
const ReadySection = () => (
  <Section>
    <Container>
      <SectionHeader label="Your stay" title="Tell us when you want to go." rest="We'll help you pick the villa and plan the days there." />

      {/* Two cards then the text; three columns (photo, phone, text) from `xl`. */}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Link to="/collections" className="group relative block min-h-[22rem] overflow-hidden rounded-card">
          <img data-parallax src={cardPhoto.src} alt={cardPhoto.alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" style={{ objectPosition: cardPhoto.pos }} />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-deep/60 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-6">
            <Text as="p" variant="title" tone="image" className="max-w-[14rem]">
              See the villas in our collection
            </Text>
            <span className="grid size-10 shrink-0 place-items-center bg-canvas text-ink">
              <ArrowUpRight className="size-4" />
            </span>
          </div>
        </Link>

        {/* The scene is drawn 490 units wide and centred, so narrower cards crop it evenly; --r is one unit. */}
        <div aria-hidden style={{ containerType: "inline-size" }}>
          <div className="relative overflow-hidden rounded-card bg-canvas-sunk [--r:max(1px,calc(100cqw/462))]" style={{ height: r(360) }}>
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
        </div>

        <div className="flex flex-col justify-center max-xl:pt-5 md:max-xl:col-span-2 xl:pl-6">
          <Text className="max-w-md">Someone who knows the villas will answer your questions, usually within 24 hours.</Text>
          <ul className="mt-6 flex flex-col gap-2">
            {checklist.map((item) => (
              <li key={item} className="flex items-center gap-2 text-body text-ink-soft">
                <Check aria-hidden className="size-4 shrink-0 text-ink" strokeWidth={1.5} />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center gap-1">
            <Button asChild>
              <Link to="/contact">Plan my stay</Link>
            </Button>
            <Button asChild size="icon">
              <Link to={askLink.to} aria-label={askLink.label}>
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Container>
  </Section>
);

export default ReadySection;
