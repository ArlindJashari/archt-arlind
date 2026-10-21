import { Link } from "react-router-dom";
import conciergeImage from "@/assets/concierge.jpg";
import { Button, Container, Section, Text } from "@/design-system";

const ConciergeSection = () => (
  <Section flush tone="deep">
    <div className="grid grid-cols-1 lg:grid-cols-2">
      <div className="aspect-square lg:aspect-auto">
        <img src={conciergeImage} alt="Luxury concierge service" className="size-full object-cover" loading="lazy" width={1200} height={800} />
      </div>
      <Container className="flex flex-col justify-center py-section lg:max-w-none lg:px-[max(var(--ds-gutter),4vw)]">
        <Text variant="micro" tone="inverse" className="mb-4 uppercase opacity-50">
          Concierge
        </Text>
        <Text variant="headline" as="h2" tone="inherit" balance className="mb-6 max-w-[16ch]">
          From the perfect villa to the perfect stay
        </Text>
        <Text variant="body" tone="inverse" className="mb-4 max-w-md opacity-70">
          Our concierge team crafts every detail of your experience — tailored dining, wellness retreats, local discoveries, celebrations, and seamless logistics.
        </Text>
        <Text variant="body" tone="inverse" className="mb-10 max-w-md opacity-70">
          Because the architecture of your stay extends far beyond the walls.
        </Text>
        <Button asChild variant="inverse" size="lg" className="self-start">
          <Link to="/contact">Plan My Stay</Link>
        </Button>
      </Container>
    </div>
  </Section>
);

export default ConciergeSection;
