import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDownRight } from "lucide-react";
import { Text, cn } from "@/design-system";

/**
 * The villa page below its hero: a free editorial page on a Swiss grid, the way an architecture studio presents
 * a project, with the home page's motion. No boxes: each section opens with a hairline across the page and a
 * tiny uppercase label in the left column ("01 / About the house"); the content sits on the twelve columns to
 * its right. Between sections: a running band of words and full-width photographs that drift as they pass;
 * numbers count up as they arrive and a statement lights up word by word.
 */

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Calls back once, the first time the element comes into view. */
const useArrive = <T extends Element>(onArrive: () => void) => {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        onArrive();
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
    // Once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
};

/** Tiny uppercase type: the labels at the edges of the grid. */
export const Label = ({ children, className }: { children: ReactNode; className?: string }) => (
  <Text as="span" variant="micro" tone="inherit" className={cn("uppercase tracking-eyebrow", className)}>
    {children}
  </Text>
);

/** A section of the page: hairline, label column, content on the grid. */
export const Row = ({ id, index, label, tone = "canvas", children }: { id?: string; index: number; label: string; tone?: "canvas" | "deep" | "night"; children: ReactNode }) => (
  <section id={id} className={cn("scroll-mt-[var(--ds-nav-h)] px-gutter", tone === "deep" ? "bg-deep text-on-deep" : tone === "night" ? "bg-night text-on-deep" : "text-ink")}>
    <div className={cn("grid gap-x-6 gap-y-8 border-t py-16 md:grid-cols-12 md:py-24", tone === "canvas" ? "border-ink/15" : "border-on-deep/15")}>
      <div className="flex justify-between gap-4 md:col-span-3 md:flex-col md:justify-start md:gap-2">
        <Label className="opacity-60">{String(index).padStart(2, "0")} /</Label>
        <Label>{label}</Label>
      </div>
      <div className="min-w-0 md:col-span-9">{children}</div>
    </div>
  </section>
);

/** The section's headline: calm, regular weight, set tight. */
export const Headline = ({ children, className }: { children: ReactNode; className?: string }) => (
  <Text as="h2" variant="headline" weight="regular" tone="inherit" balance className={className} style={{ lineHeight: 1.08, letterSpacing: "-0.025em" }}>
    {children}
  </Text>
);

/** Small copy, a column wide. */
export const Copy = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn("flex flex-col gap-4 text-small leading-relaxed opacity-75", className)}>{children}</div>;

/** A number that counts up from zero the first time it is seen: "10 / guests". */
export const Stat = ({ value, prefix = "", suffix = "", label }: { value: number; prefix?: string; suffix?: string; label: string }) => {
  const [shown, setShown] = useState(() => (reducedMotion() ? value : 0));
  const decimals = Number.isInteger(value) ? 0 : 1;
  const ref = useArrive<HTMLDivElement>(() => {
    if (reducedMotion()) return;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1400);
      // Ease out: fast at first, settling on the number.
      setShown(value * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  return (
    <div ref={ref} className="border-t border-ink/15 pt-4">
      <Text as="p" variant="display" weight="regular" tone="inherit" className="tabular-nums" style={{ lineHeight: 1, letterSpacing: "-0.03em" }}>
        {prefix}
        {shown.toFixed(decimals)}
        {suffix}
      </Text>
      <Text as="p" variant="caption" tone="inherit" className="mt-3 opacity-60">
        {label}
      </Text>
    </div>
  );
};

/** A numbered list in two columns, each item on a hairline: "01  Infinity pool". */
export const Numbered = ({ items, aside }: { items: string[]; aside?: (i: number) => ReactNode }) => (
  <ol className="grid gap-x-10 sm:grid-cols-2">
    {items.map((item, i) => (
      <li key={item} className="group flex items-baseline gap-5 border-b border-ink/15 py-4 transition-[padding] duration-base ease-ds-out hover:pl-2">
        <Text as="span" variant="title" weight="regular" tone="inherit" className="w-8 shrink-0 tabular-nums">
          {String(i + 1).padStart(2, "0")}
        </Text>
        <Text as="span" variant="small" tone="inherit" className="flex-1">
          {item}
        </Text>
        {aside && (
          <Text as="span" variant="caption" tone="inherit" className="shrink-0 opacity-60">
            {aside(i)}
          </Text>
        )}
      </li>
    ))}
  </ol>
);

/** A photograph on the grid with its code and caption under a hairline, like a studio's project tile. It drifts. */
export const PhotoTile = ({ src, code, caption, ratio = "aspect-[4/3]", onOpen, className }: { src: string; code: string; caption?: string; ratio?: string; onOpen?: () => void; className?: string }) => (
  <button type="button" onClick={onOpen} className={cn("group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink", className)}>
    <div className={cn("overflow-hidden rounded-tile bg-canvas-sunk", ratio)}>
      <img data-parallax="0.08" src={src} alt={caption ?? ""} loading="lazy" className="size-full object-cover transition-[filter] duration-slow group-hover:brightness-105" />
    </div>
    <div className="mt-3 flex items-center justify-between gap-3 border-b border-ink/15 pb-3">
      <Text as="span" variant="small" tone="inherit">
        <span className="font-semibold">{code}</span>
        {caption && <span className="opacity-60">&ensp;{caption}</span>}
      </Text>
      <ArrowDownRight className="size-4 shrink-0 opacity-60 transition-transform duration-base ease-ds-out group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
    </div>
  </button>
);

/** A photograph in a masonry column (`PinGrid` reads `ratio` to deal it); the columns drift as the page scrolls. */
export const MasonryPhoto = ({ src, ratio, onOpen }: { src: string; ratio: number; onOpen?: () => void }) => (
  <button type="button" onClick={onOpen} className="group mb-3 block w-full overflow-hidden rounded-tile bg-canvas-sunk focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:mb-4" style={{ aspectRatio: String(ratio) }}>
    <img src={src} alt="" loading="lazy" className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" />
  </button>
);

/** A band of words running sideways across the page, between hairlines: the house in a few words. */
export const Marquee = ({ words }: { words: string[] }) => (
  <div aria-hidden className="overflow-hidden border-y border-ink/15 py-5 text-ink md:py-7">
    <div className="flex w-max motion-safe:animate-ds-marquee">
      {[0, 1].map((copy) => (
        <div key={copy} className="flex shrink-0 items-center">
          {words.map((w) => (
            <span key={`${copy}-${w}`} className="flex items-center">
              <Text as="span" variant="display" className="whitespace-nowrap px-6 font-extralight md:px-10" style={{ letterSpacing: "-0.03em" }}>
                {w}
              </Text>
              <span className="size-1.5 rounded-full bg-ink/40" />
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);

/** A photograph across the whole page, drifting as it passes, its code and caption along the foot. */
export const PhotoBand = ({ src, code, caption, onOpen }: { src: string; code: string; caption?: string; onOpen?: () => void }) => (
  <button type="button" onClick={onOpen} className="group relative block w-full overflow-hidden bg-canvas-sunk" style={{ height: "85svh", minHeight: "26rem" }}>
    <img data-parallax="0.12" src={src} alt={caption ?? ""} loading="lazy" className="absolute inset-0 size-full object-cover" />
    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-deep/55 to-transparent px-gutter pb-6 pt-24 text-on-image">
      <Label>{code}</Label>
      {caption && <Label className="opacity-85">{caption}</Label>}
    </div>
  </button>
);

/** Large words that light up one by one as the reader scrolls through them. */
export const RevealWords = ({ text, className, style, tone }: { text: string; className?: string; style?: CSSProperties; tone?: "inherit" }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(() => (reducedMotion() ? 1 : 0));
  useEffect(() => {
    if (reducedMotion()) return;
    // Measured on every scroll, straight away (not on a later animation frame, which a busy or backgrounded
    // page may hold back), from any scrolling element; React skips the render when the value is unchanged.
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // Starts lighting as its top passes 85% down the screen, done when its middle reaches 40%.
      const start = window.innerHeight * 0.85;
      const end = window.innerHeight * 0.4 - r.height / 2;
      const p = Math.max(0, Math.min(1, (start - r.top) / (start - end)));
      setProgress(Math.round(p * 100) / 100);
    };
    update();
    document.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("resize", update);
    return () => {
      document.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
    };
  }, []);
  const words = text.split(/\s+/);
  return (
    <Text ref={ref} as="p" variant="display" weight="regular" tone={tone} balance className={className} style={style} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="transition-opacity duration-fast" style={{ opacity: Math.max(0.15, Math.min(1, progress * words.length - i + 1)) }}>
          {w}{" "}
        </span>
      ))}
    </Text>
  );
};
