import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tasteArchetypes } from "@/data/villas";
import { getTasteImage, getTasteVillas } from "@/lib/taste";
import { Container, MediaTile, Section, SectionHeader, Text } from "@/design-system";

const SLIDE_MS = 1800;
const rhythm = [0.86, 1.12, 0.77, 1.22];

const TasteCard = ({ archetype, ratio }: { archetype: { name: string; descriptor: string }; ratio: number }) => {
  const { matches, cover } = getTasteVillas(archetype.name);
  const [hovered, setHovered] = useState(false);
  const [index, setIndex] = useState(0);

  const sliding = hovered && matches.length > 0;
  const current = sliding ? matches[index] : null;
  const names = matches.slice(0, 2).map((v) => v.name).join(" · ");
  const more = matches.length - 2;
  const exploreHref = `/explore?taste=${encodeURIComponent(archetype.name)}`;

  useEffect(() => {
    if (!hovered || matches.length < 2) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % matches.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [hovered, index, matches.length]);

  useEffect(() => {
    if (!hovered || matches.length < 2) return;
    const preload = new Image();
    preload.src = matches[(index + 1) % matches.length].image;
  }, [hovered, index, matches]);

  const handleLeave = () => {
    setHovered(false);
    setIndex(0);
  };

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={handleLeave}>
      <MediaTile
        src={getTasteImage(archetype.name)}
        alt={cover ? `${cover.name}, ${archetype.name}` : archetype.name}
        title={archetype.name}
        meta={current ? current.name : matches.length > 0 ? `${matches.length} ${matches.length === 1 ? "villa" : "villas"}` : undefined}
        ratio={ratio}
        overlay={
          <>
            {current && (
              <img
                key={current.id}
                src={current.image}
                alt={`${current.name}, ${current.location}`}
                className="absolute inset-0 size-full animate-fade-in-slow object-cover"
              />
            )}
            <Link
              to={current ? `/villa/${current.id}` : exploreHref}
              aria-label={current ? current.name : `Discover ${archetype.name} villas`}
              className="absolute inset-0 z-10"
            />
            {sliding && matches.length > 1 && (
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 flex items-center gap-1.5" aria-hidden="true">
                {matches.map((v, i) => (
                  <span key={v.id} className={`h-0.5 max-w-6 flex-1 rounded-full transition-colors duration-base ${i === index ? "bg-on-image" : "bg-on-image/40"}`} />
                ))}
              </div>
            )}
          </>
        }
        footer={
          <div className="mt-1.5">
            <Text variant="caption" tone="soft" className="line-clamp-2">
              {archetype.descriptor}
            </Text>
            {matches.length > 0 && (
              <Text variant="caption" tone="subtle" className="mt-1 line-clamp-1 italic">
                {names}
                {more > 0 && ` +${more}`}
              </Text>
            )}
            <Link to={exploreHref} className="mt-2 inline-block text-caption font-semibold transition-opacity duration-base hover:opacity-60">
              Discover villas →
            </Link>
          </div>
        }
      />
    </div>
  );
};

const TasteSection = () => (
  <Section>
    <Container>
      <SectionHeader title="What kind of space are you drawn to?" lead="Begin your journey through architectural character, not geography." />

      <div className="grid grid-cols-2 items-start gap-x-4 gap-y-10 md:gap-x-5 lg:grid-cols-4">
        {tasteArchetypes.map((archetype, i) => (
          <TasteCard key={archetype.name} archetype={archetype} ratio={rhythm[i % rhythm.length]} />
        ))}
      </div>
    </Container>
  </Section>
);

export default TasteSection;
