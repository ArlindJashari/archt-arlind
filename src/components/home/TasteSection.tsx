import { Link } from "react-router-dom";
import { identities } from "@/data/taste/identities";
import { villas } from "@/data/villas";
import { photos } from "@/data/taste/imagery";
import { Button, Container, PinGrid, PinTile, Section, SectionHeader, Text } from "@/design-system";

const rhythm = [0.72, 1.02, 0.66, 0.86, 1.1, 0.78, 0.7, 0.95];

const TasteSection = () => {
  return (
    <Section>
      <Container>
        <SectionHeader
          title="Eight ways of experiencing a place."
          lead="The quiz reads the scenes you are drawn to and reveals a spatial identity. These are the eight ways we give that instinct a name."
        />
        <PinGrid
          end={
            <div className="flex w-full flex-col items-center justify-center gap-4 rounded-tile bg-canvas-sunk/60 p-6 text-center md:p-8">
              <Text variant="micro" tone="soft" className="uppercase tracking-eyebrow">12 visual scenes · 2 minutes</Text>
              <Text variant="title" className="max-w-xs text-balance">Your taste is more than a list of filters.</Text>
              <Button asChild shape="pill">
                <Link to="/quiz/play">Discover your spatial identity</Link>
              </Button>
              <Link to="/collections" className="min-h-10 inline-flex items-center text-small underline-offset-4 hover:underline">The full collection</Link>
            </div>
          }
        >
          {identities.map((identity, index) => {
            const photo = photos[identity.hero];
            const count = villas.filter((villa) => villa.archetype === identity.archetype || villa.secondaryArchetype === identity.archetype).length;
            return (
              <PinTile
                key={identity.id}
                to={"/p/" + identity.id}
                src={photo.src}
                alt={photo.alt}
                title={identity.name}
                meta={identity.description}
                facts={[count + (count === 1 ? " house in the collection" : " houses in the collection")]}
                tag="Spatial identity"
                ratio={rhythm[index % rhythm.length]}
              />
            );
          })}
        </PinGrid>
      </Container>
    </Section>
  );
};

export default TasteSection;
