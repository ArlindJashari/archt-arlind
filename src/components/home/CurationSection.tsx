import { Body, Container, Section, SectionHeader, Text, Title } from "@/design-system";

const criteria = [
  { title: "Architectural Integrity", description: "Every villa is selected for its design merit — from material choices to spatial composition." },
  { title: "Design Language", description: "We look for homes with a clear aesthetic point of view, not generic luxury." },
  { title: "Emotional Atmosphere", description: "A villa must evoke feeling — calm, drama, warmth, or wonder." },
  { title: "Spatial Experience", description: "How light moves through rooms, how indoor meets outdoor, how space shapes your day." },
  { title: "Hospitality Quality", description: "Design alone isn't enough. Every stay must deliver exceptional service and comfort." },
];

const CurationSection = () => (
  <Section>
    <Container>
      <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeader title="Our curation method" lead="A curated few. Each one, unforgettable." className="mb-6 md:mb-6" />
          <Body className="max-w-md">
            We don't list hundreds of properties. We curate a living portfolio of architectural excellence, personally visited and selected against five rigorous criteria.
          </Body>
        </div>

        <ol className="divide-y divide-ink/10 border-y border-ink/10">
          {criteria.map((item, index) => (
            <li key={item.title} className="flex items-start gap-6 py-6">
              <Text variant="micro" tone="subtle" className="mt-1.5 w-6 shrink-0 tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </Text>
              <div>
                <Title>{item.title}</Title>
                <Body className="mt-1 text-small">{item.description}</Body>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Container>
  </Section>
);

export default CurationSection;
