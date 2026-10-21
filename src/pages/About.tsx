import PageLayout from "@/components/PageLayout";
import { Container, NumberedList, PageHeader, Section, Text } from "@/design-system";

const criteria = [
  { title: "Architectural Integrity", description: "Every villa must demonstrate exceptional design quality — a clear architectural vision executed with precision and care." },
  { title: "Design Language", description: "We seek homes with a distinct aesthetic identity, not generic luxury. Each villa should have a point of view." },
  { title: "Emotional Atmosphere", description: "A great villa creates feeling — calm, drama, warmth, or wonder. We select for emotional resonance, not just amenity lists." },
  { title: "Spatial Experience", description: "How light moves through rooms, how thresholds shape transitions, how indoor meets outdoor — these spatial qualities define a stay." },
  { title: "Hospitality Quality", description: "Design alone isn't enough. Every villa must deliver exceptional service, comfort, and local knowledge." },
];

const AboutPage = () => (
  <PageLayout>
    <Section>
      <Container className="max-w-5xl">
        <PageHeader eyebrow="About" title="Our curation method" className="mb-12 md:mb-14" />

        <div className="mb-20 max-w-2xl space-y-6">
          <Text variant="body" tone="soft" className="leading-[1.8]">
            archtaste is not a marketplace. We are a curated portfolio of architectural distinction — 40 villas, each one personally visited, photographed, and selected against five rigorous criteria.
          </Text>
          <Text variant="body" tone="soft" className="leading-[1.8]">
            We believe that where you stay shapes how you feel. A villa is not a commodity — it is a spatial experience, an atmosphere, a design proposition. Our role is to connect discerning travellers with the homes that reflect their aesthetic identity.
          </Text>
          <Text variant="body" tone="soft" className="leading-[1.8]">
            Every villa in our collection tells a story through its architecture, materials, and relationship to landscape. We look for homes that move people — not just shelter them.
          </Text>
        </div>

        <Text variant="title" as="h2" className="mb-6">
          The five criteria
        </Text>
        <NumberedList items={criteria} layout="columns" />
      </Container>
    </Section>
  </PageLayout>
);

export default AboutPage;
