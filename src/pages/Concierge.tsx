import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import loneField from "@/assets/concierge-lone-field.jpg";
import { Button, Container, PageHeader, Section, Text } from "@/design-system";

const services = [
  { title: "Private Chef", description: "From intimate dinners to multi-course celebrations, crafted by local culinary artisans." },
  { title: "Airport Transfer", description: "Seamless arrivals and departures with private chauffeur service." },
  { title: "Wellness & Spa", description: "In-villa treatments, spa access, and holistic wellness programs." },
  { title: "Yoga & Mindfulness", description: "Private sessions in settings designed for inner peace." },
  { title: "Local Cultural Access", description: "Private tours, artisan visits, and behind-the-scenes cultural experiences." },
  { title: "Celebration Planning", description: "Birthdays, anniversaries, proposals — designed with precision and soul." },
  { title: "Family Services", description: "Childcare, family activities, and flexible scheduling for all ages." },
  { title: "Boat & Excursions", description: "Private sailing, island hopping, and curated day trips." },
];

const ConciergePage = () => (
  <PageLayout>
    <Section className="pb-0 md:pb-0">
      <Container>
        <PageHeader
          eyebrow="Concierge"
          title="From the perfect villa to the perfect stay"
          lead="Every archtaste stay comes with a dedicated concierge who knows the villa, the region, and the art of tailoring. We don't just arrange — we design your experience."
        />
        {/* Cropped low enough to keep the figure and the horizon in the wide frame. */}
        <img src={loneField} alt="A lone figure standing in a vast field of grass under a pale sky" className="aspect-[21/9] w-full rounded-tile object-cover" style={{ objectPosition: "50% 62%" }} width={1920} height={800} />
      </Container>
    </Section>

    <Section>
      <Container>
        <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <div key={service.title} className="border-t border-ink/10 pt-6">
              <Text variant="title" as="h3">
                {service.title}
              </Text>
              <Text variant="small" tone="soft" className="mt-2">
                {service.description}
              </Text>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <Button asChild size="lg">
            <Link to="/contact">Plan My Stay</Link>
          </Button>
        </div>
      </Container>
    </Section>
  </PageLayout>
);

export default ConciergePage;
