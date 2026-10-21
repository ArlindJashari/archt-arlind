import type { ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import PhotoGallery from "@/components/PhotoGallery";
import { villas } from "@/data/villas";
import { Button, Chip, Container, NumberedList, PageHeader, Section, Stat, Text } from "@/design-system";

const Block = ({ label, children, className = "mb-16" }: { label: string; children: ReactNode; className?: string }) => (
  <div className={className}>
    <Text variant="micro" tone="subtle" className="mb-4 uppercase">
      {label}
    </Text>
    {children}
  </div>
);

const VillaDetail = () => {
  const { id } = useParams();
  const villa = villas.find((v) => v.id === id);

  if (!villa) {
    return (
      <PageLayout>
        <Section>
          <Container className="text-center">
            <PageHeader align="center" title="Villa not found" className="mb-8" />
            <Button asChild variant="outline">
              <Link to="/explore">Back to explore</Link>
            </Button>
          </Container>
        </Section>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <PhotoGallery photos={villa.gallery ?? [villa.image]} name={villa.name} note={villa.photoNote} />

      <Section>
        <Container className="max-w-5xl">
          <PageHeader
            size="xl"
            title={villa.name}
            meta={
              <div className="flex flex-col gap-4">
                <Text variant="small" tone="soft">
                  {villa.location}, {villa.country}
                </Text>
                <div className="flex flex-wrap gap-2">
                  <Chip>{villa.archetype}</Chip>
                  {villa.secondaryArchetype && <Chip>{villa.secondaryArchetype}</Chip>}
                </div>
              </div>
            }
          />

          <blockquote className="mb-16 border-l-2 border-ink pl-6 md:pl-8">
            <Text variant="headline" weight="light" tone="soft" as="p" balance>
              {villa.shortDescription}
            </Text>
          </blockquote>

          <Block label="The architecture">
            <Text variant="body" tone="soft" className="max-w-2xl leading-[1.8]">
              {villa.longStory}
            </Text>
            <div className="mt-6 flex flex-wrap gap-2">
              {villa.materials.map((m) => (
                <Chip key={m} variant="outline">
                  {m}
                </Chip>
              ))}
            </div>
          </Block>

          <div className="mb-16 rounded-tile bg-canvas-sunk p-8 md:p-12">
            <Text variant="micro" tone="subtle" className="mb-4 uppercase">
              What this villa feels like
            </Text>
            <Text variant="headline" weight="light" as="p" balance>
              {villa.feelsLike}
            </Text>
          </div>

          <Block label="Best for">
            <Text variant="body">{villa.bestFor}</Text>
          </Block>

          <Block label="Why guests choose it">
            <NumberedList items={villa.whyGuestsChooseIt.map((reason) => ({ title: reason }))} />
          </Block>

          <Block label="Experiences available">
            <div className="flex flex-wrap gap-2">
              {villa.experienceTags.map((tag) => (
                <Chip key={tag} variant="outline">
                  {tag}
                </Chip>
              ))}
            </div>
          </Block>

          <Block label="Practical details" className="mb-16 border-t border-ink/10 pt-12">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              <Stat label="Guests" value={`Up to ${villa.guests}`} />
              <Stat label="Bedrooms" value={villa.bedrooms} />
              <Stat label="From" value={villa.priceFrom ? `€${villa.priceFrom.toLocaleString()} / week` : "Price on request"} />
              <Stat label="Location" value={villa.location} />
            </div>
            <div className="mt-8">
              <p className="mb-3 text-caption text-ink-subtle">Amenities</p>
              <div className="flex flex-wrap gap-2">
                {villa.amenities.map((a) => (
                  <Chip key={a}>{a}</Chip>
                ))}
              </div>
            </div>
          </Block>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/contact">Check availability</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/contact">Speak with a curator</Link>
            </Button>
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default VillaDetail;
