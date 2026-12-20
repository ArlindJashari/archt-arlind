import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import dockDive from "@/assets/letter-dock-dive.jpg";
import ponyRiver from "@/assets/letter-pony-river.jpg";
import arrivalDogs from "@/assets/letter-arrival-dogs.jpg";
import estateHorses from "@/assets/letter-estate-horses.jpg";
import snowDeparture from "@/assets/letter-snow-departure.jpg";
import motorbikeRide from "@/assets/letter-motorbike-ride.jpg";
import pierJump from "@/assets/letter-pier-jump.jpg";
import longTable from "@/assets/letter-long-table.jpg";
import pastelSky from "@/assets/philosophy-sky.jpg";
import crumpledPaper from "@/assets/philosophy-paper.jpg";
import darkCrumpledPaper from "@/assets/philosophy-paper-dark.jpg";
import Navbar from "@/components/Navbar";
import { Button, HandNote, Logo, Stage, Text, cn, type HandNoteProps } from "@/design-system";

/**
 * The philosophy as one long board read sideways, full screen and on its own (no site bar, no footer), held in place while the
 * page scrolls, its contents sliding by from right to left. Snapshots in white borders lean into each other with
 * handwritten notes beside them; each statement sets its first words in full ink and lets the rest follow softer;
 * at the end, the sky opens up and the board signs off.
 */

// The sky: pastel clouds melting from blue at the top to pink below (from Pinterest, by Design & Art).
const clouds = pastelSky;
// Fine noise (an SVG turbulence tile), laid over a long dark fade to dither it: the usual cure for banding.
const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
// The letter: a blank sheet of softly crumpled paper (from Pinterest, by Vinko Visuals).
const oldPaper = crumpledPaper;
// In dark mode, a dark letter instead: a sheet of black wrinkled paper (from Pinterest), close in tone to the warm
// dark, so it sits on it as it is and only its creases show.
const darkPaper = darkCrumpledPaper;

// Below this the board is read downwards, as a story, rather than held and slid sideways.
const PHONE = "(max-width: 767px)";

/*
 * Motion, all driven by the sideways scroll (see `update` below), so it plays forwards and back with it:
 * - every piece marked `data-in` gets --in, 0 → 1 as it comes in from the right edge (`data-lag` starts it later);
 * - snapshots marked `data-depth` get --px, a little extra sideways drift, so they sit at different depths.
 * Snapshots drop in and settle into their lean, statements rise, notes write themselves on from left to right.
 * The first screen's pieces also rise in once as the page opens (`first`, a delay in ms).
 */
const entrance = (first?: number) => (first === undefined ? {} : { className: "motion-safe:animate-ds-rise", style: { animationDelay: `${first}ms` } });

/** A snapshot in a white border, leaning as if laid down by hand. */
const Snap = ({ src, alt, turn, depth = 0, first, className }: { src: string; alt: string; turn: number; depth?: number; first?: number; className?: string }) => {
  const enter = entrance(first);
  return (
    <figure
      data-in
      data-depth={depth}
      className={cn("absolute rounded-chip bg-on-image p-[0.4rem] shadow-float", enter.className, className)}
      style={{
        ...enter.style,
        rotate: `calc(${turn}deg * (0.2 + 0.8 * var(--in, 1)))`,
        translate: `calc(var(--px, 0) * 1px) calc((1 - var(--in, 1)) * 56px)`,
        scale: "calc(0.9 + 0.1 * var(--in, 1))",
        opacity: "var(--in, 1)",
      }}
    >
      <img src={src} alt={alt} loading="lazy" className="size-full object-cover" />
    </figure>
  );
};

/** A handwritten note that writes itself on, left to right, a moment after what it points at. */
const Note = ({ lag = 0.25, first, className, style, ...props }: HandNoteProps & { lag?: number; first?: number }) => {
  const enter = entrance(first);
  return (
    <HandNote
      data-in
      data-lag={lag}
      className={cn(enter.className, className)}
      style={{ ...enter.style, ...style, clipPath: "inset(-30% calc((1 - var(--in, 1)) * 130% - 30%) -30% -30%)" }}
      {...props}
    />
  );
};

/** A statement: its first words in full ink, the rest softer (or the reverse, with `softFirst`). It rises in. */
const Statement = ({ strong, rest, softFirst, first, className }: { strong: string; rest: string; softFirst?: boolean; first?: number; className?: string }) => (
  <Text
    as="p"
    variant="title"
    data-in
    data-lag={0.1}
    className={cn("font-normal leading-snug", entrance(first).className, className)}
    style={{ ...entrance(first).style, letterSpacing: "-0.01em", opacity: "var(--in, 1)", translate: "0 calc((1 - var(--in, 1)) * 24px)" }}
  >
    {softFirst ? (
      <>
        <span className="text-ink-soft">{rest}</span> <span className="font-medium text-ink">{strong}</span>
      </>
    ) : (
      <>
        <span className="font-medium text-ink">{strong}</span> <span className="text-ink-soft">{rest}</span>
      </>
    )}
  </Text>
);

/**
 * One stretch of the board: as tall as the stage, as wide as it needs, its pieces placed freely. On phones, a
 * stretch of the story instead: full width, its pieces one under another in reading order (backgrounds, marked
 * `data-bg`, stay behind), each still leaning, the snapshots overlapping a little.
 */
const Panel = ({ className, children }: { className?: string; children: ReactNode }) => (
  <section
    className={cn(
      "relative shrink-0 md:h-full",
      "max-md:flex max-md:w-full max-md:flex-col max-md:items-center max-md:gap-8 max-md:overflow-hidden max-md:px-6 max-md:py-12",
      "max-md:[&>*:not([data-bg])]:!static max-md:[&>figure]:-my-3",
      // Snapshots zigzag down the page, as if laid one on another.
      "max-md:[&>figure:nth-of-type(odd)]:self-start max-md:[&>figure:nth-of-type(odd)]:ml-2 max-md:[&>figure:nth-of-type(even)]:self-end max-md:[&>figure:nth-of-type(even)]:mr-2",
      className
    )}
  >
    {children}
  </section>
);

const PhilosophyPage = () => {
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  // How far the board slides: from its start to the far edge of its last panel (which is exactly as wide as the
  // stage), less what the stage shows. Anything leaning or drifting past an edge never adds to it. On phones the
  // board reads downwards instead, and nothing slides. Measured again whenever the board or the stage changes.
  useEffect(() => {
    const el = track.current;
    const stage = el?.parentElement;
    if (!el || !stage) return;
    const phone = window.matchMedia(PHONE);
    const measure = () => {
      if (phone.matches) return setDistance(0);
      const width = stage.clientWidth;
      el.style.setProperty("--stage-w", `${width}px`);
      const last = el.lastElementChild as HTMLElement | null;
      setDistance(last ? Math.max(0, last.offsetLeft + last.offsetWidth - width) : 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(stage);
    phone.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      phone.removeEventListener("change", measure);
    };
  }, []);

  // The page's vertical scroll, while the stage is held, moves the board sideways: straight away on every scroll.
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = window.matchMedia(PHONE);
    const update = () => {
      if (!outer.current || !track.current) return;
      const down = phone.matches;
      const x = down ? 0 : Math.min(distance, Math.max(0, -outer.current.getBoundingClientRect().top));
      track.current.style.transform = down ? "" : `translate3d(${-x}px, 0, 0)`;
      // Each piece's way in: from 0 at the edge it comes in from (the stage's right edge; on phones, the bottom of
      // the screen) to 1 once it has come a third of the way across.
      const span = down ? window.innerHeight : (track.current.parentElement?.clientWidth ?? window.innerWidth);
      track.current.querySelectorAll<HTMLElement>("[data-in]").forEach((el) => {
        const lag = Number(el.dataset.lag ?? 0);
        const depth = down ? 0 : Number(el.dataset.depth ?? 0);
        const box = el.getBoundingClientRect();
        const at = down ? box.top : box.left - (Number(el.style.getPropertyValue("--px")) || 0);
        const p = still ? 1 : Math.min(1, Math.max(0, (span - at) / (span * 0.33) - lag));
        el.style.setProperty("--in", p.toFixed(3));
        // Drift measured from the middle of the stage, so a snapshot stays near its notes: a few dozen px at most.
        el.style.setProperty("--px", depth && !still ? ((at - span / 2) * depth).toFixed(1) : "0");
      });
    };
    update();
    document.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("resize", update);
    phone.addEventListener("change", update);
    return () => {
      document.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
      phone.removeEventListener("change", update);
    };
  }, [distance]);

  return (
    <div className="bg-canvas text-ink">
      {/* The header every page shares, as the home hero draws it. */}
      <Navbar />
      {/* As tall as the slide is long, so scrolling down reads the board across; the stage stays put meanwhile.
          On phones it is simply the board's own height, read downwards. */}
      <div ref={outer} style={{ height: distance ? `calc(100svh + ${distance}px)` : undefined }}>
        <div className="md:sticky md:top-0 md:h-[100svh]">
          <Stage tone="canvas" className="md:h-full">
            <h1 className="sr-only">Our philosophy</h1>

            <div ref={track} className="flex flex-col md:h-full md:w-max md:flex-row md:will-change-transform">
              {/* 1 — Where you stay: the opening line, a small pill, two snapshots, and "read on". */}
              <Panel className="max-md:pt-28 max-sm:pt-40 md:w-[62rem]">
                {/* Behind it all, a blank sheet of paper, as the clouds are at the end: a letter with nothing written
                    yet, faded out on every side. On the cream, white paper whose creases are multiplied in; on the warm
                    dark, a sheet of black wrinkled paper, close in tone to the page (white paper only goes murky there). */}
                <img
                  data-bg
                  src={oldPaper}
                  alt=""
                  aria-hidden
                  className="pointer-events-none absolute left-[3rem] top-[9%] h-[80%] w-[32rem] rotate-[-5deg] object-cover opacity-50 mix-blend-multiply dark:hidden motion-safe:animate-ds-drift [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent),linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)] max-md:left-[5%] max-md:top-[2%] max-md:h-[62%] max-md:w-[90%]"
                />
                <img
                  data-bg
                  src={darkPaper}
                  alt=""
                  aria-hidden
                  className="pointer-events-none absolute left-[3rem] top-[9%] hidden h-[80%] w-[32rem] rotate-[-5deg] object-cover opacity-50 dark:block motion-safe:animate-ds-drift [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_22%,black_78%,transparent),linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)] max-md:left-[5%] max-md:top-[2%] max-md:h-[62%] max-md:w-[90%]"
                />
                <div className="absolute left-8 top-[34%] w-[17rem] md:left-14">
                  <Statement first={150} strong="Where you stay" rest="shapes the way you see the world, and yourself." />
                  <Button asChild size="sm" variant="outline" shape="pill" className="mt-6 motion-safe:animate-ds-rise [animation-delay:300ms]">
                    <Link to="/quiz">Discover your taste</Link>
                  </Button>
                </div>
                <Snap src={dockDive} alt="Two boys diving off a wooden dock into a lake, a dog and a friend watching" turn={-4} depth={0.04} first={250} className="left-[24rem] top-[17%] h-[11.5rem] w-[17rem] md:left-[27rem]" />
                <Snap src={ponyRiver} alt="A boy riding a pony through a river, two dogs swimming beside them" turn={5} depth={-0.03} first={400} className="left-[21rem] top-[44%] h-[15rem] w-[11.5rem] md:left-[23rem]" />
                <Note first={700} arrow="down-right" turn={-6} className="absolute bottom-[14%] left-[12rem] md:left-[15rem]">
                  read on
                </Note>
              </Panel>

              {/* 2 — Our story: a note, the paragraph, and the first of the next snapshots peeking in. */}
              <Panel className="w-[34rem]">
                <Note arrow="down-right" turn={-8} className="absolute left-0 top-[24%]">
                  {"a few words\nfrom us"}
                </Note>
                <Statement
                  strong="Through our journey with Architecture Wave,"
                  rest="we have found extraordinary places, each with its own character, atmosphere and story. Some invite us to slow down; others awaken curiosity, or bring us closer to nature."
                  className="absolute left-[2.5rem] top-[34%] w-[19rem]"
                />
              </Panel>

              {/* 3 — What a place gives: three snapshots with captions, then the belief, softer then firm. */}
              <Panel className="w-[60rem]">
                <Note turn={-3} className="absolute left-[3rem] top-[17%]">
                  slow mornings
                </Note>
                {/* In reading order (which is how phones show it): each caption next to its snapshot. */}
                <Snap src={estateHorses} alt="Tea set out by a lake, horses grazing before a brick manor" turn={-3} depth={0.05} className="left-0 top-[24%] h-[15.5rem] w-[11rem]" />
                <Snap src={motorbikeRide} alt="A couple riding a motorbike along a palm-lined road, hair in the wind" turn={4} depth={-0.04} className="left-[8rem] top-[40%] h-[12rem] w-[10rem]" />
                <Note arrow="up-left" arrowFirst turn={-4} className="absolute left-[8rem] top-[70%]">
                  {"the long way\nround"}
                </Note>
                <Note arrow="down-left" arrowFirst turn={-2} className="absolute left-[21rem] top-[15%]">
                  tables that stay late
                </Note>
                <Snap src={longTable} alt="Family and friends laughing around a long table by a lake" turn={6} depth={0.07} className="left-[17rem] top-[26%] h-[15rem] w-[11rem]" />
                <Statement
                  softFirst
                  rest="Finding the right place is about more than choosing a destination."
                  strong="It is about understanding your taste, your sense of beauty, and how you want to feel."
                  className="absolute left-[33rem] top-[33%] w-[20rem]"
                />
                <Note arrow="up-left" arrowFirst turn={8} className="absolute left-[50rem] top-[62%]">
                  {"why we made\narchtaste"}
                </Note>
              </Panel>

              {/* 4 — What we look for: two more snapshots, then what we seek. */}
              <Panel className="w-[52rem]">
                <Snap src={snowDeparture} alt="Two small dogs beside a vintage convertible and luggage in the snow" turn={-5} depth={0.05} className="left-[2rem] top-[22%] h-[12rem] w-[16rem]" />
                <Snap src={pierJump} alt="Friends and a dog leaping off a wooden pier into the water" turn={4} depth={-0.04} className="left-[9rem] top-[47%] h-[13rem] w-[11rem]" />
                <Note arrow="up-left" arrowFirst turn={-5} className="absolute left-[21rem] top-[70%]">
                  {"beauty is\npersonal"}
                </Note>
                <Statement
                  softFirst
                  rest="We look beyond beautiful interiors and impressive architecture."
                  strong="We seek places with a distinct identity, where design, nature, atmosphere and experience come together."
                  className="absolute left-[25rem] top-[30%] w-[20rem]"
                />
              </Panel>

              {/* 5 — The sky opens: clouds fading in from the cream, the last line, and the way on. */}
              <Panel className="overflow-hidden max-md:min-h-[90svh] max-md:justify-center md:w-[var(--stage-w,100vw)]">
                <img
                  data-bg
                  src={clouds}
                  alt=""
                  loading="lazy"
                  className={cn(
                    "absolute inset-y-0 right-0 h-full w-[85%] object-cover object-[50%_55%] opacity-90 motion-safe:animate-ds-drift [mask-composite:intersect]",
                    "[mask-image:linear-gradient(to_right,transparent,black_55%),linear-gradient(to_bottom,black_70%,transparent)]",
                    // On the warm dark: dimmed by its opacity alone (a filter and blend there broke the long dark fade
                    // into visible bands), softened a touch to hide the photo's blocks, and faded on an eased curve.
                    "dark:opacity-[0.42] dark:blur-[1px] dark:saturate-[1.25]",
                    "dark:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,.04)_12%,rgba(0,0,0,.14)_24%,rgba(0,0,0,.32)_36%,rgba(0,0,0,.55)_48%,rgba(0,0,0,.78)_60%,rgba(0,0,0,.93)_72%,black_84%),linear-gradient(to_bottom,black_0%,black_52%,rgba(0,0,0,.85)_64%,rgba(0,0,0,.55)_76%,rgba(0,0,0,.25)_88%,transparent_100%)]"
                  )}
                />
                {/* A fine grain over the ending on the warm dark: it dithers the long, low fade so it never steps. */}
                <div data-bg aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[85%] opacity-[0.08] mix-blend-overlay [mask-image:linear-gradient(to_right,transparent,black_60%)] dark:block" style={{ backgroundImage: grain }} />
                <div className="absolute left-[10%] top-[30%] w-[19rem]">
                  <Statement softFirst rest="Because sometimes the right place gives you space to reconnect, and to return with a different perspective." strong="" />
                </div>
                <div className="absolute left-[55%] top-[38%] w-[17rem]">
                  <Text as="p" variant="title" className="font-medium leading-snug" style={{ letterSpacing: "-0.01em" }}>
                    Find places that feel like you.
                  </Text>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button asChild size="sm" shape="pill">
                      <Link to="/quiz">
                        Discover your taste
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline" shape="pill" className="bg-canvas/70">
                      <Link to="/collections">See the collections</Link>
                    </Button>
                  </div>
                  <Logo className="mt-8 opacity-70" />
                </div>
              </Panel>
            </div>
          </Stage>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default PhilosophyPage;
