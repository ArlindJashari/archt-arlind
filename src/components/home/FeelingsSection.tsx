import { feelings } from "@/data/villas";
import FeelingIcon from "@/components/FeelingIcon";
import { Container, LinkCard, Section, SectionHeader } from "@/design-system";

const FeelingsSection = () => (
  <Section tone="sunk">
    <Container>
      <SectionHeader title="How do you want to feel?" lead="Experiences by feeling" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {feelings.map((feeling) => (
          <LinkCard key={feeling.id} to={`/explore?feeling=${feeling.id}`} title={feeling.label} icon={<FeelingIcon id={feeling.id} />} />
        ))}
      </div>
    </Container>
  </Section>
);

export default FeelingsSection;
