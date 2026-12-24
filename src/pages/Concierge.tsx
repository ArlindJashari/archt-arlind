import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import loneField from "@/assets/concierge-lone-field.jpg";
import { Button, Container, PageHeader, Section, Text } from "@/design-system";

const services = [
  { title: "Private chef", description: "A local chef cooks at the house, for two people or for a party." },
  { title: "Airport transfer", description: "A driver takes you to the house and back to the airport." },
  { title: "Wellness and spa", description: "Treatments at the villa, or a booking at a spa nearby." },
  { title: "Yoga", description: "Private classes at the house." },
  { title: "Local culture", description: "Private tours and visits to local makers." },
  { title: "Celebrations", description: "Birthdays, anniversaries and proposals." },
  { title: "Families", description: "Childcare and things to do with children." },
  { title: "Boats and day trips", description: "Sailing, island hopping and day trips." },
];

const ConciergePage = () => (
  <PageLayout>
    <Section className="pb-0">
      <Container>
        <PageHeader
          eyebrow="Concierge"
          title="Help with the rest of your stay"
          lead="Every archtaste stay comes with a concierge who knows the villa and the area. Tell them what you need."
        />
        {/* Cropped low enough to keep the figure and the horizon in the wide frame. */}
        <img src={loneField} alt="A lone figure standing in a vast field of grass under a pale sky" className="aspect-[21/9] w-full rounded-tile object-cover" style={{ objectPosition: "50% 62%" }} width={1920} height={800} />
      </Container>
    </Section>

    <Section>
      <Container>
        <div className="grid grid-cols-1 gap-x-3 gap-y-stack md:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <div key={service.title} className="border-t border-ink/10 pt-4">
              <Text variant="title" as="h3">
                {service.title}
              </Text>
              <Text variant="small" tone="soft" className="mt-2">
                {service.description}
              </Text>
            </div>
          ))}
        </div>

        <div className="mt-block text-center">
          <Button asChild size="lg">
            <Link to="/contact">Plan my stay</Link>
          </Button>
        </div>
      </Container>
    </Section>
  </PageLayout>
);

export default ConciergePage;
