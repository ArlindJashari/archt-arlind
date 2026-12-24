import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { feelings, tasteArchetypes, type Feeling, type TasteArchetype } from "@/data/villas";
import { photos, type PhotoId } from "@/data/taste/imagery";
import { getTasteVillas } from "@/lib/taste";
import FeelingIcon from "@/components/FeelingIcon";
import { Button, Container, PinGrid, PinTile, Section, SectionHeader, Text, ToggleChip } from "@/design-system";

// Each space is shown through a mood photograph rather than one listing, so the tile stands for the whole taste.
const moodFor: Record<TasteArchetype, PhotoId> = {
  "Mediterranean Soul": "rivieraPool",
  "Secluded Luxury": "desertNight",
  "Nature Immersion": "safariTent",
  "Minimal Zen": "aerialPool",
  "Sculptural Escape": "rockPool",
  "Family Sanctuary": "earthCourtyard",
  "Modern Statement": "gardenLounge",
  "Art House Living": "slowAfternoon",
};

// Tile heights cycle through this rhythm so the masonry never lines up into rows.
const rhythm = [0.72, 1.02, 0.66, 0.86, 1.1, 0.78, 0.7, 0.95];

// "I want to disconnect" -> "Disconnect"
const feelingLabel = (label: string) => {
  const short = label.replace(/^I want (to )?/, "");
  return short.charAt(0).toUpperCase() + short.slice(1);
};

const TasteSection = () => {
  const [feeling, setFeeling] = useState<Feeling | null>(null);

  // Each taste with the villas behind it; a feeling narrows them and hides tastes with none left.
  const spaces = useMemo(
    () =>
      tasteArchetypes
        .map((archetype) => ({ archetype, villas: getTasteVillas(archetype.name).matches.filter((v) => !feeling || v.feelings.includes(feeling)) }))
        .filter(({ villas }) => villas.length > 0),
    [feeling]
  );

  const total = new Set(spaces.flatMap(({ villas }) => villas.map((v) => v.id))).size;

  const collectionsHref = (taste?: string) => {
    const params = new URLSearchParams();
    if (taste) params.set("taste", taste);
    if (feeling) params.set("feeling", feeling);
    const qs = params.toString();
    return qs ? `/collections?${qs}` : "/collections";
  };

  return (
    <Section>
      <Container>
        <SectionHeader label="Tastes" title="What kind of space are you drawn to?" lead="We group villas by the character of their architecture. Pick a feeling to narrow them down." />

        {/* Phones: one row that scrolls sideways, rather than a wall of pills before the first photograph. */}
        <div role="group" aria-label="Filter by feeling" className="no-scrollbar mb-stack flex flex-wrap gap-2 max-sm:-mx-gutter max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:overflow-y-hidden max-sm:overscroll-x-contain max-sm:px-gutter max-sm:[&>*]:shrink-0">
          <ToggleChip size="lg" pressed={!feeling} onClick={() => setFeeling(null)}>
            All
          </ToggleChip>
          {feelings.map((f) => (
            <ToggleChip key={f.id} size="lg" pressed={feeling === f.id} onClick={() => setFeeling(feeling === f.id ? null : f.id)}>
              <FeelingIcon id={f.id} className="size-4" />
              {feelingLabel(f.label)}
            </ToggleChip>
          ))}
        </div>

        <div aria-live="polite">
          <PinGrid
            end={
              <div className="flex w-full flex-col items-center justify-center gap-4 rounded-tile bg-canvas-sunk/60 p-6 text-center max-sm:p-4">
                <Text variant="micro" tone="soft" className="uppercase tracking-eyebrow">
                  {total} {total === 1 ? "villa" : "villas"} · {spaces.length} {spaces.length === 1 ? "taste" : "tastes"}
                </Text>
                <Text variant="title" className="max-w-xs text-balance">
                  {feeling ? "Every villa for this feeling, in one place." : "Every villa, chosen in person."}
                </Text>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button asChild shape="pill">
                    <Link to={collectionsHref()}>Explore all villas</Link>
                  </Button>
                  <Button asChild shape="pill" variant="outline">
                    <Link to="/quiz">Take the taste quiz</Link>
                  </Button>
                </div>
              </div>
            }
          >
            {spaces.map(({ archetype, villas }, i) => {
              const photo = photos[moodFor[archetype.name]];
              const beds = villas.map((v) => v.bedrooms);
              const [minBeds, maxBeds] = [Math.min(...beds), Math.max(...beds)];
              const prices = villas.flatMap((v) => (v.priceFrom ? [v.priceFrom] : []));
              return (
                <PinTile
                  key={archetype.name}
                  to={collectionsHref(archetype.name)}
                  src={photo.src}
                  alt={photo.alt}
                  title={archetype.name}
                  meta={archetype.descriptor}
                  facts={[`Sleeps up to ${Math.max(...villas.map((v) => v.guests))}`, minBeds === maxBeds ? `${minBeds} bedrooms` : `${minBeds}–${maxBeds} bedrooms`]}
                  price={prices.length ? `From €${Math.min(...prices).toLocaleString()} / week` : "Price on request"}
                  tag={`${villas.length} ${villas.length === 1 ? "villa" : "villas"}`}
                  ratio={rhythm[i % rhythm.length]}
                />
              );
            })}
          </PinGrid>
        </div>

      </Container>
    </Section>
  );
};

export default TasteSection;
