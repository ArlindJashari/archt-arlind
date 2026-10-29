import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, Compass, ConciergeBell, Ruler } from "lucide-react";
import { photos, type Photo, type PhotoId } from "@/data/taste/imagery";
import { Button, Container, cn } from "@/design-system";

// Measured from the reference: the content is drawn on an 850-unit-wide board. --r is one board unit,
// so every size and position below keeps the reference's proportions at any width (never below 1px).
const r = (n: number) => `calc(${n} * var(--r))`;
const boardVars = { "--r": "max(1px, calc(100cqw / 850))" } as CSSProperties;

// Warm, golden-hour photography only: it sets the mood of the whole section.
const featured = photos.rivieraPool;

const features = [
  { icon: BadgeCheck, label: "In-person visits" },
  { icon: Ruler, label: "Five criteria" },
  { icon: ConciergeBell, label: "Concierge included" },
];

// Fanned photos: centre point inside the card, rotation. Sizes are 68 x 88 board units.
const fan: { id: PhotoId; x: number; y: number; rotate: number; spread: number; turn: number }[] = [
  // spread / turn: how far each print opens out (px, deg) as the card scrolls through.
  { id: "slowAfternoon", x: 65, y: 116, rotate: 0, spread: 0, turn: 0 },
  { id: "earthCourtyard", x: 130, y: 105, rotate: -15, spread: -10, turn: 5 },
  { id: "desertNight", x: 195, y: 77, rotate: -31, spread: -20, turn: 10 },
];

const card = "relative overflow-hidden bg-canvas-sunk/50";

/** Second section of the home page: who we are and three cards. Layout matches the reference 1:1. */
const AboutSection = () => (
  <section className="bg-canvas text-ink">
    <Container>
      <div style={{ containerType: "inline-size" }}>
        <div style={{ ...boardVars, paddingTop: r(40), paddingBottom: r(45) }}>
          {/* Top row: label, then the statement starting 227 units in */}
          <div className="flex flex-col md:grid" style={{ gridTemplateColumns: `${r(227)} 1fr`, gap: r(14) }}>
            <span
              className="w-fit self-start rounded-full bg-canvas-sunk/70 text-ink"
              style={{ fontSize: r(9.5), lineHeight: 1, padding: `${r(8.5)} ${r(12)}` }}
            >
              About archtaste
            </span>
            <h2 className="font-normal" style={{ fontSize: r(30), lineHeight: 1.13, letterSpacing: "-0.03em", marginTop: r(7) }}>
              We visit every villa in person and choose it for its architecture,{" "}
              <span className="text-ink-soft">its atmosphere and the way it makes you feel.</span>
            </h2>
          </div>

          {/* Three cards, 272 units tall */}
          <div className="grid md:grid-cols-3" style={{ gap: r(6), marginTop: r(27) }}>
            {/* 1. The promise, with the owner CTA */}
            <div className={cn(card, "flex flex-col")} style={{ borderRadius: r(15), padding: `${r(20)} ${r(19)} ${r(19)}`, minHeight: r(272) }}>
              <Compass aria-hidden strokeWidth={1.6} style={{ width: r(22), height: r(22) }} />
              <p style={{ fontSize: r(13), lineHeight: 18 / 13, marginTop: r(40), maxWidth: r(222) }}>
                A curated portfolio, not a marketplace. Every villa is selected against five criteria, from its architecture to its hospitality.
              </p>
              <ul className="flex" style={{ marginTop: r(21), gap: r(14) }}>
                {features.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-start gap-1.5 text-caption text-ink-soft" style={{ maxWidth: r(82) }}>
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
            <Link to={`/collections?taste=${encodeURIComponent("Mediterranean Soul")}`} className={cn(card, "group block")} style={{ borderRadius: r(15), minHeight: r(272) }}>
              <img data-parallax src={featured.src} alt={featured.alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" style={{ objectPosition: featured.pos }} />
              <div aria-hidden className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-deep/35 to-transparent" />
              <p className="absolute font-light text-on-image" style={{ left: r(18), top: r(20), fontSize: r(20), lineHeight: 1.2, letterSpacing: "-0.02em" }}>
                Mediterranean Soul
              </p>
            </Link>

            {/* 3. The journal, as a fanned stack of photos */}
            <Link to="/journal" className={cn(card, "group flex flex-col justify-end")} style={{ borderRadius: r(15), padding: `${r(20)} ${r(19)} ${r(24)}`, minHeight: r(272) }}>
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
                        width: r(68),
                        height: r(88),
                        left: r(f.x - 34),
                        top: r(f.y - 44),
                        transform: `rotate(${f.rotate}deg)`,
                        borderRadius: r(6),
                        padding: r(3),
                      }}
                    >
                      <div className="size-full overflow-hidden" style={{ borderRadius: r(4) }}>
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
              <p className="relative" style={{ fontSize: r(13), lineHeight: 18 / 13, maxWidth: r(240) }}>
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
