import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  Bike,
  Building2,
  ChefHat,
  Clapperboard,
  Dumbbell,
  Flame,
  Footprints,
  Mountain,
  Sailboat,
  Snowflake,
  Sparkles,
  Sun,
  Trees,
  UtensilsCrossed,
  Waves,
  Wifi,
  Wine,
  type LucideIcon,
} from "lucide-react";
import { RevealWords } from "@/components/villa/Editorial";
import { photoWords, type WordPhoto } from "@/components/villa/PhotoWords";
import { Text, cn } from "@/design-system";

/**
 * The villa page's sections, on the site's warm dark (night) with its cream ink, after a residential tower's launch
 * page and a luxury house's listing: a line of facts between hairlines, a statement over a photograph that fades
 * into the page with the house's strengths as numbered rows, its services as a grid of icons, and a gallery that moves one photograph at a time.
 */

/** A small label at the left edge of a section, with its icon: "▣ about the house". */
const SideLabel = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <Text as="span" variant="caption" tone="inherit" className="flex items-center gap-2 opacity-60">
    <Icon className="size-3.5" />
    {children}
  </Text>
);


/** A line between hairlines, parting the hero from the page: "• Our largest house  • …". */
export const FactsStrip = ({ facts }: { facts: string[] }) => (
  <div className="border-y border-on-deep/10 bg-night px-gutter py-6 text-on-deep">
    <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-10">
      {facts.map((f) => (
        <li key={f} className="flex text-small opacity-85">
          <span className="mr-2 opacity-60">•</span>
          {f}
        </li>
      ))}
    </ul>
  </div>
);

export interface Strength {
  title: string;
  aside: string;
}

/**
 * The house in a sentence, large, over a photograph fading into the dark, with a short note; then its
 * strengths as numbered rows across the page: "/01  the cantilevered pool ………  Deep privacy".
 */
export const Statement = ({
  photo,
  statement,
  note,
  strengths,
  photos = [],
  onPhoto = () => {},
}: {
  photo: string;
  statement: string;
  note: string[];
  strengths: Strength[];
  /** The house's own captioned photographs: words in the text that name one carry it (see PhotoWords). */
  photos?: WordPhoto[];
  onPhoto?: (index: number) => void;
}) => {
  // The strengths, large, take their photographs first; the note takes what is left.
  const words = photoWords(photos, onPhoto);
  const titles = strengths.map((s) => words(s.title, 1));
  const paragraphs = note.map((p) => words(p, 2));
  return (
  <section className="relative isolate overflow-hidden bg-night text-on-deep">
    {/* The photograph in full, under a light veil: a little more where the words sit. It is masked to nothing
        over its lower part, so it melts into the page with no edge, wherever the parallax has moved it. */}
    <div className="absolute inset-x-0 top-0 -z-20 h-[82%] overflow-hidden [mask-image:linear-gradient(to_bottom,black_45%,transparent)]">
      <img data-parallax="0.1" src={photo} alt="" loading="lazy" className="size-full scale-110 object-cover" />
    </div>
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[82%] bg-gradient-to-r from-night/70 via-night/35 to-transparent" />
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[82%] bg-gradient-to-b from-night/40 via-night/10 to-transparent" />

    <div className="grid gap-y-10 px-gutter pb-16 pt-24 md:grid-cols-12 md:gap-x-6 md:pb-24 md:pt-36">
      <div className="md:col-span-2">
        <SideLabel icon={Building2}>about the house</SideLabel>
      </div>
      <div className="md:col-span-8">
        <RevealWords text={statement} tone="inherit" className="font-light" style={{ lineHeight: 1.04, letterSpacing: "-0.025em" }} />
        {/* Small copy on a frosted cream panel, so it reads over the photograph. */}
        <div className="mt-10 grid gap-5 rounded-card bg-night/70 p-5 backdrop-blur-md sm:max-w-md">
          {note.map((p, i) => (
            <Text key={p} as="p" variant="small" tone="inherit" className="leading-relaxed text-on-deep/80">
              {paragraphs[i]}
            </Text>
          ))}
        </div>
      </div>
    </div>

    <ol>
      {strengths.map((s, i) => (
        <li key={s.title} className="grid gap-y-3 border-t border-on-deep/15 px-gutter py-8 md:grid-cols-12 md:gap-x-6">
          <div className="md:col-span-2" />
          <div className="md:col-span-6">
            <Text as="span" variant="caption" tone="inherit" className="italic opacity-50">
              /{String(i + 1).padStart(2, "0")}
            </Text>
            <Text as="p" variant="headline" weight="light" tone="inherit" className="mt-4 lowercase text-on-deep/90" style={{ letterSpacing: "-0.02em" }}>
              {titles[i]}
            </Text>
          </div>
          <div className="md:col-span-3 md:col-start-10 md:pt-1">
            <Text as="p" variant="caption" weight="semibold" tone="inherit" className="opacity-80">
              {s.aside}
            </Text>
          </div>
        </li>
      ))}
    </ol>
  </section>
  );
};

// The icon for an amenity, by what it names (first match wins, so the specific rules come first).
const iconRules: [RegExp, LucideIcon][] = [
  [/barbecue|bbq|grill/i, Flame],
  [/air.?con|cooling/i, Snowflake],
  [/path|walk|trail/i, Footprints],
  [/pool|swim|jacuzzi|hot tub/i, Waves],
  [/spa|sauna|hammam|bath/i, Bath],
  [/chef|kitchen|pizza/i, ChefHat],
  [/wine|cellar|\bbar\b/i, Wine],
  [/cinema|screen|film/i, Clapperboard],
  [/gym|fitness|yoga/i, Dumbbell],
  [/fire|hearth/i, Flame],
  [/garden|grove|olive|forest/i, Trees],
  [/ski|mountain|slope/i, Mountain],
  [/boat|dock|sail|beach|sea/i, Sailboat],
  [/terrace|sun|view/i, Sun],
  [/dining|table/i, UtensilsCrossed],
  [/bike|tennis|court|play/i, Bike],
  [/wifi|office|work/i, Wifi],
];
const iconFor = (name: string) => iconRules.find(([re]) => re.test(name))?.[1] ?? Sparkles;

const SPECTRUM = 9;

/**
 * What the house offers, as a centred grid of line icons, with the promise under it. The icons arrive in colour,
 * each its own hue from the spectrum tokens, and settle to cream one after another as the
 * section scrolls up the screen. The scroll writes a single number (--p, 0 to 1) on the section; each icon turns
 * it into its own slightly later progress (--pi) and mixes its colour toward cream by that much, in CSS.
 */
export const Services = ({ items, promise }: { items: string[]; promise: string }) => {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Measured on every scroll, straight away, from any scrolling element. In colour while the section arrives;
    // all cream once it has risen most of its height above the middle of the screen.
    const update = () => {
      const r = el.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.6 - r.top) / (r.height * 0.85)));
      el.style.setProperty("--p", p.toFixed(3));
    };
    update();
    document.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("resize", update);
    return () => {
      document.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section ref={ref} className="border-t border-on-deep/10 bg-night px-gutter py-16 text-on-deep md:py-20" style={{ "--p": 0 } as CSSProperties}>
      <ul className="mx-auto grid max-w-3xl grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
        {items.map((item, i) => {
          const Icon = iconFor(item);
          const hue = `rgb(var(--ds-spectrum-${(i % SPECTRUM) + 1}))`;
          // This icon's own progress: the same scroll, a little later for each one, so they settle in turn. No CSS
          // transition: the scroll itself moves the colour, frame by frame, so it is already smooth.
          const style = {
            "--pi": `clamp(0, calc(var(--p) * 1.6 - ${(i * 0.07).toFixed(2)}), 1)`,
            color: `color-mix(in oklab, ${hue} calc((1 - var(--pi)) * 100%), rgb(var(--ds-on-deep)))`,
          } as CSSProperties;
          return (
            <li key={item} className="flex flex-col items-center gap-3 text-center">
              <Icon className="size-5" strokeWidth={1.25} style={style} />
              <Text as="span" variant="caption" tone="inherit" className="opacity-85">
                {item}
              </Text>
            </li>
          );
        })}
      </ul>
      <Text as="p" variant="caption" tone="inherit" balance className="mx-auto mt-12 max-w-lg text-center text-on-deep/55">
        {promise}
      </Text>
    </section>
  );
};

export interface GalleryPhoto {
  src: string;
  caption?: string;
}

const Round = ({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) => (
  <button type="button" aria-label={label} onClick={onClick} className="flex size-12 shrink-0 items-center justify-center rounded-full border border-on-image/60 text-on-image backdrop-blur-sm transition-colors duration-fast hover:bg-on-image/15">
    {children}
  </button>
);

/**
 * The photographs one at a time: the current one large in the middle, its neighbours peeking in at the sides
 * (a press on one moves to it), round arrows, the count ("03 / 20") and the caption set large.
 */
export const Gallery = ({ photos, onOpen }: { photos: GalleryPhoto[]; onOpen: (index: number) => void }) => {
  const [at, setAt] = useState(0);
  if (!photos.length) return null;
  const go = (i: number) => setAt((i + photos.length) % photos.length);
  const prev = photos[(at - 1 + photos.length) % photos.length];
  const next = photos[(at + 1) % photos.length];
  const current = photos[at];
  const count = (n: number) => String(n).padStart(2, "0");

  return (
    <section className="border-t border-on-deep/10 bg-night py-16 text-on-deep md:py-20">
      <div className="grid grid-cols-[1fr] gap-3 md:grid-cols-[1fr_3.2fr_1fr] md:gap-4">
        <button type="button" onClick={() => go(at - 1)} aria-label="Previous photograph" className="relative hidden overflow-hidden md:block">
          <img key={prev.src} src={prev.src} alt="" loading="lazy" className="absolute inset-0 size-full animate-fade-in object-cover opacity-60 transition-opacity duration-base hover:opacity-90" />
        </button>
        <div className="relative overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
          <button type="button" onClick={() => onOpen(at)} aria-label="Open the photograph" className="absolute inset-0">
            <img key={current.src} src={current.src} alt={current.caption ?? ""} className="size-full animate-fade-in object-cover" />
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-deep/70 to-transparent p-5 pt-20 md:p-8">
            <div className="text-on-image">
              <Text as="p" variant="micro" tone="inherit" className="tabular-nums opacity-80">
                {count(at + 1)} / {count(photos.length)}
              </Text>
              {current.caption && (
                <Text key={current.caption} as="p" variant="display" weight="light" tone="inherit" className="mt-2 animate-ds-rise" style={{ lineHeight: 1, letterSpacing: "-0.03em" }}>
                  {current.caption}
                </Text>
              )}
            </div>
            <div className="pointer-events-auto flex gap-2">
              <Round label="Previous photograph" onClick={() => go(at - 1)}>
                <ArrowLeft className="size-4" />
              </Round>
              <Round label="Next photograph" onClick={() => go(at + 1)}>
                <ArrowRight className="size-4" />
              </Round>
            </div>
          </div>
        </div>
        <button type="button" onClick={() => go(at + 1)} aria-label="Next photograph" className="relative hidden overflow-hidden md:block">
          <img key={next.src} src={next.src} alt="" loading="lazy" className="absolute inset-0 size-full animate-fade-in object-cover opacity-60 transition-opacity duration-base hover:opacity-90" />
        </button>
      </div>
    </section>
  );
};
