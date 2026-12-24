import { Link } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, Compass, MessageCircle, Ruler } from "lucide-react";
import { photos, type Photo, type PhotoId } from "@/data/taste/imagery";
import { Button, Container, Section, SectionHeader, Text } from "@/design-system";

// The fanned photos are drawn on a board as wide as their card and 272 units across; --r is one unit.
const r = (n: number) => `calc(${n} * var(--r))`;

// Warm, golden-hour photography only: it sets the mood of the whole section.
const featured = photos.rivieraPool;

const features = [
  { icon: BadgeCheck, label: "In-person visits" },
  { icon: Ruler, label: "Five criteria" },
  { icon: MessageCircle, label: "Real people reply" },
];

// Fanned photos: centre point inside the card, rotation. Each is 68 x 88 units.
const fan: { id: PhotoId; x: number; y: number; rotate: number; spread: number; turn: number }[] = [
  // spread / turn: how far each print opens out (px, deg) as the card scrolls through.
  { id: "slowAfternoon", x: 65, y: 116, rotate: 0, spread: 0, turn: 0 },
  { id: "earthCourtyard", x: 130, y: 105, rotate: -15, spread: -10, turn: 5 },
  { id: "desertNight", x: 195, y: 77, rotate: -31, spread: -20, turn: 10 },
];

const card = "relative min-h-[22rem] overflow-hidden rounded-card bg-canvas-sunk lg:min-h-[26rem]";

/** Second section of the home page: who we are and three cards. */
const AboutSection = () => (
  <Section>
    <Container>
      <SectionHeader label="About archtaste" title="We visit every villa ourselves." rest="We choose it for its architecture and for how it feels to stay there." />

      <div className="grid gap-3 md:grid-cols-3">
        {/* 1. The promise, with the owner CTA */}
        <div className={`${card} flex flex-col p-6 max-md:min-h-0`}>
          <Compass aria-hidden strokeWidth={1.5} className="size-6" />
          <Text className="mt-8 max-w-sm">Every villa is checked against the same five criteria, from its architecture to its hospitality.</Text>
          <ul className="mb-6 mt-4 flex flex-wrap gap-x-4 gap-y-2">
            {features.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5 whitespace-nowrap text-caption text-ink-soft">
                <Icon aria-hidden className="size-3.5 shrink-0 text-ink" strokeWidth={1.5} />
                {label}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-center gap-1">
            <Button asChild>
              <Link to="/contact?topic=property">List your villa</Link>
            </Button>
            <Button asChild size="icon">
              <Link to="/philosophy" aria-label="Our philosophy">
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* 2. One taste, full bleed, with its name */}
        <Link to={`/collections?taste=${encodeURIComponent("Mediterranean Soul")}`} className={`${card} group block`}>
          <img data-parallax src={featured.src} alt={featured.alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" style={{ objectPosition: featured.pos }} />
          <div aria-hidden className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-deep/35 to-transparent" />
          <Text as="p" variant="title" tone="image" className="absolute left-6 top-6">
            Mediterranean Soul
          </Text>
        </Link>

        {/* 3. The journal, as a fanned stack of photos */}
        <Link to="/journal" className={`${card} group flex flex-col justify-end p-6`}>
          <div aria-hidden className="absolute inset-0" style={{ containerType: "inline-size" }}>
            <div className="[--r:calc(100cqw/272)]">
              {fan.map((f) => {
                const photo: Photo = photos[f.id];
                return (
                  <div
                    key={f.id}
                    data-parallax-x={f.spread || undefined}
                    data-parallax-rotate={f.turn || undefined}
                    className="absolute overflow-hidden bg-canvas p-1 shadow-float transition-transform duration-slow ease-ds-out group-hover:-translate-y-1"
                    style={{ width: r(68), height: r(88), left: r(f.x - 34), top: r(f.y - 44), transform: `rotate(${f.rotate}deg)` }}
                  >
                    <div className="size-full overflow-hidden">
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
          </div>
          <Text className="relative max-w-sm">From our journal: where to go for architecture, for quiet, or with the family.</Text>
        </Link>
      </div>
    </Container>
  </Section>
);

export default AboutSection;
