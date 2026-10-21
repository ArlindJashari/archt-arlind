import { Link, useParams } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import VillaCard from "@/components/VillaCard";
import { collections, villas } from "@/data/villas";
import { Button, Container, PageHeader, Section, Text } from "@/design-system";

const ratios = [1.3, 1.05, 1.3, 1.05];

const CollectionDetail = () => {
  const { id } = useParams();
  const collection = collections.find((c) => c.id === id);

  if (!collection) {
    return (
      <PageLayout>
        <Section>
          <Container className="text-center">
            <PageHeader align="center" title="Collection not found" className="mb-8" />
            <Button asChild variant="outline">
              <Link to="/collections">Back to collections</Link>
            </Button>
          </Container>
        </Section>
      </PageLayout>
    );
  }

  const collectionVillas = villas.filter((v) => collection.villaIds.includes(v.id));

  return (
    <PageLayout>
      <Section>
        <Container>
          <PageHeader
            back={{ label: "All collections", to: "/collections" }}
            title={collection.name}
            lead={collection.description}
            meta={
              <Text variant="small" weight="semibold">
                {collectionVillas.length} villa{collectionVillas.length !== 1 ? "s" : ""}
              </Text>
            }
          />

          <div className="grid grid-cols-1 items-start gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {collectionVillas.map((villa, i) => (
              <VillaCard key={villa.id} villa={villa} showDescription ratio={ratios[i % ratios.length]} className="w-full" />
            ))}
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default CollectionDetail;
