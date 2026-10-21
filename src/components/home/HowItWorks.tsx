import { Compass, Sparkles, Phone } from "lucide-react";
import { Body, Container, IconBadge, Section, SectionHeader, Text, Title } from "@/design-system";

const steps = [
  {
    icon: Compass,
    title: "Discover your taste",
    description: "Explore architectural styles, moods, and spaces that resonate with you — or take our Taste Quiz for a guided recommendation.",
  },
  {
    icon: Sparkles,
    title: "Explore curated matches",
    description: "Browse a refined selection of villas that align with your aesthetic identity and desired experience.",
  },
  {
    icon: Phone,
    title: "Craft your stay with concierge",
    description: "Our team designs every detail — from the villa to the experiences — ensuring your stay is as personal as the space itself.",
  },
];

const HowItWorks = () => (
  <Section tone="sunk">
    <Container className="max-w-5xl">
      <SectionHeader align="center" title="A journey guided by taste, not algorithms" className="mb-14 md:mb-16" />

      <ol className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8">
        {steps.map((step, index) => (
          <li key={step.title} className="flex flex-col items-center text-center">
            <IconBadge shape="circle" size="lg" tone="canvas">
              <step.icon strokeWidth={1.5} />
            </IconBadge>
            <Text variant="micro" tone="subtle" className="mb-2 mt-6 uppercase">
              Step {index + 1}
            </Text>
            <Title>{step.title}</Title>
            <Body className="mt-3 max-w-xs text-small">{step.description}</Body>
          </li>
        ))}
      </ol>
    </Container>
  </Section>
);

export default HowItWorks;
