import { Link } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, Compass, MessageCircle, Ruler } from "lucide-react";
import { photos, type Photo, type PhotoId } from "@/data/taste/imagery";
import { Button, Container, cn } from "@/design-system";

// Measured from the reference: the content is drawn on an 850-unit-wide board. --r is one board unit, so every
// size and position below keeps the reference's proportions from `md` up. On a phone the cards stack, so a unit is
// a plain pixel (and the fanned photos, --rf, a little larger), with type floored to sizes that read on a phone.
const r = (n: number) => `calc(${n} * var(--r))`;
const rf = (n: number) => `calc(${n} * var(--rf))`;
const read = (n: number, floor: number) => `max(${floor}px, ${r(n)})`;
const board = "[--r:1px] [--rf:1.4px] md:[--r:max(1px,calc(100cqw/850))] md:[--rf:var(--r)]";

// Warm, golden-hour photography only: it sets the mood of the whole section.
const featured = photos.rivieraPool;

const features = [
  { icon: BadgeCheck, label: "In-person visits" },
  { icon: Ruler, label: "Five criteria" },
  { icon: MessageCircle, label: "Real people reply" },
];

// Fanned photos: centre point inside the card, rotation. Sizes are 68 x 88 board units.
const fan: { id: PhotoId; x: number; y: number; rotate: number; spread: number; turn: number }[] = [
  // spread / turn: how far each print opens out (px, deg) as the card scrolls through.
  { id: "slowAfternoon", x: 65, y: 116, rotate: 0, spread: 0, turn: 0 },
  { id: "earthCourtyard", x: 130, y: 105, rotate: -15, spread: -10, turn: 5 },
  { id: "desertNight", x: 195, y: 77, rotate: -31, spread: -20, turn: 10 },
];

const card = "relative overflow-hidden rounded-card bg-canvas-sunk";

/** Second section of the home page: who we are and three cards. Layout matches the reference 1:1. */
const AboutSection = () => (
  <section className="bg-canvas text-ink">
    <Container>
      <div style={{ containerType: "inline-size" }}>
        <div className={board} style={{ paddingTop: r(40), paddingBottom: r(45) }}>
          {/* Top row: label, then the statement starting 227 units in */}
          <div className="flex flex-col md:grid" style={{ gridTemplateColumns: `${r(227)} 1fr`, gap: r(14) }}>
            <span
              className="w-fit self-start bg-canvas-sunk text-ink"
              style={{ fontSize: read(9.5, 12), lineHeight: 1, padding: `${r(8.5)} ${r(12)}` }}
            >
              About archtaste
            </span>
            <h2 className="font-normal" style={{ fontSize: read(30, 26), lineHeight: 1.13, letterSpacing: "-0.03em", marginTop: r(7) }}>
              We visit every villa in person and choose it for its architecture,{" "}
              <span className="text-ink-soft">its atmosphere and the way it makes you feel.</span>
            </h2>
          </div>

          {/* Three cards, 272 units tall */}
          <div className="grid [--mh:17rem] md:grid-cols-3 md:[--mh:calc(272*var(--r))]" style={{ gap: r(6), marginTop: r(27) }}>
            {/* 1. The promise, with the owner CTA */}
            <div className={cn(card, "flex flex-col")} style={{ borderRadius: 0, padding: `${r(20)} ${r(19)} ${r(19)}`, minHeight: "var(--mh)" }}>
              <Compass aria-hidden strokeWidth={1.6} style={{ width: r(22), height: r(22) }} />
              <p className="md:max-w-[calc(222*var(--r))]" style={{ fontSize: read(13, 16), lineHeight: 18 / 13, marginTop: r(40) }}>
                A curated portfolio, not a marketplace. Every villa is selected against five criteria, from its architecture to its hospitality.
              </p>
              <ul className="flex flex-wrap" style={{ marginTop: r(21), columnGap: r(14), rowGap: 8 }}>
                {features.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-start gap-1.5 text-caption text-ink-soft md:max-w-[calc(82*var(--r))]">
                    <Icon aria-hidden className="mt-px size-3.5 shrink-0 text-ink" strokeWidth={1.6} />
                    {label}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex items-center gap-1" style={{ paddingTop: r(17) }}>
                <Button asChild shape="pill">
                  <Link to="/contact?topic=property">Onboard your property</Link>
                </Button>
                <Button asChild shape="pill" size="icon">
                  <Link to="/philosophy" aria-label="Our philosophy">
                    <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* 2. One taste, full bleed, with its name in light type */}
            <Link to={`/collections?taste=${encodeURIComponent("Mediterranean Soul")}`} className={cn(card, "group block")} style={{ borderRadius: 0, minHeight: "var(--mh)" }}>
              <img data-parallax src={featured.src} alt={featured.alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" style={{ objectPosition: featured.pos }} />
              <div aria-hidden className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-deep/35 to-transparent" />
              <p className="absolute font-light text-on-image" style={{ left: r(18), top: r(20), fontSize: read(20, 22), lineHeight: 1.2, letterSpacing: "-0.02em" }}>
                Mediterranean Soul
              </p>
            </Link>

            {/* 3. The journal, as a fanned stack of photos */}
            <Link to="/journal" className={cn(card, "group flex flex-col justify-end max-md:[--mh:23rem]")} style={{ borderRadius: 0, padding: `${r(20)} ${r(19)} ${r(24)}`, minHeight: "var(--mh)" }}>
              <div aria-hidden className="absolute inset-0">
                {fan.map((f) => {
                  const photo: Photo = photos[f.id];
                  return (
                    <div
                      key={f.id}
                      data-parallax-x={f.spread || undefined}
                      data-parallax-rotate={f.turn || undefined}
                      className="absolute overflow-hidden bg-canvas shadow-float transition-transform duration-slow ease-ds-out group-hover:-translate-y-1"
                      style={{
                        width: rf(68),
                        height: rf(88),
                        left: rf(f.x - 34),
                        top: rf(f.y - 44),
                        transform: `rotate(${f.rotate}deg)`,
                        borderRadius: 0,
                        padding: r(3),
                      }}
                    >
                      <div className="size-full overflow-hidden" style={{ borderRadius: 0 }}>
                        <img
                          src={photo.src}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover"
                          style={{ objectPosition: photo.pos, transform: photo.zoom ? `scale(${photo.zoom})` : undefined, transformOrigin: photo.pos ?? "50% 50%" }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="relative md:max-w-[calc(240*var(--r))]" style={{ fontSize: read(13, 16), lineHeight: 18 / 13 }}>
                Stories about space, light and the art of staying well, from our journal.
              </p>
            </Link>
          </div>

        </div>
      </div>
    </Container>
  </section>
);

export default AboutSection;
