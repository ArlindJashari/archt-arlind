import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { villas } from "@/data/villas";
import { Button, Chip, Container, MediaTile, Section, SectionHeader } from "@/design-system";

// Tiles in a row deliberately change shape and size (design-system rule: vary the row).
const rhythm = [
  { ratio: 0.86, scale: 1 },
  { ratio: 1.12, scale: 1.3 },
  { ratio: 0.77, scale: 1.1 },
  { ratio: 1.22, scale: 1.25 },
];

const FeaturedVillas = () => {
  const track = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <Section>
      <Container>
        <SectionHeader
          title="New villas"
          action={{ label: "See all villas →", to: "/explore" }}
          aside={
            <div className="hidden gap-2 md:flex">
              <Button variant="outline" shape="pill" size="icon" onClick={() => scroll(-1)} aria-label="Previous villas">
                <ChevronLeft className="size-5" />
              </Button>
              <Button variant="outline" shape="pill" size="icon" onClick={() => scroll(1)} aria-label="Next villas">
                <ChevronRight className="size-5" />
              </Button>
            </div>
          }
        />

        <div
          ref={track}
          className="no-scrollbar -mx-gutter flex scroll-px-gutter snap-x snap-mandatory items-start gap-4 overflow-x-auto px-gutter pb-2 md:gap-5"
          style={{ "--tile": "clamp(220px, 22vw, 340px)" } as React.CSSProperties}
        >
          {villas.map((villa, i) => {
            const { ratio, scale } = rhythm[i % rhythm.length];
            return (
              <MediaTile
                key={villa.id}
                to={`/villa/${villa.id}`}
                src={villa.image}
                alt={villa.name}
                title={villa.name}
                meta={`${villa.location}, ${villa.country}`}
                detail={villa.priceFrom ? `From €${villa.priceFrom.toLocaleString()} / week` : "Price on request"}
                ratio={ratio}
                width={`calc(var(--tile) * ${scale})`}
                priority={i < 3}
                className="snap-start"
                overlay={
                  <Chip variant="inverse" size="sm" className="absolute left-3 top-3">
                    {villa.archetype}
                  </Chip>
                }
              />
            );
          })}
        </div>
      </Container>
    </Section>
  );
};

export default FeaturedVillas;
