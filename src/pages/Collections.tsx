import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { collections, villas } from "@/data/villas";
import { Container, MediaTile, PageHeader, Section, Text } from "@/design-system";

const ratios = [1.45, 1.2, 1.2, 1.45];

const CollectionsPage = () => (
  <PageLayout>
    <Section>
      <Container>
        <PageHeader
          eyebrow="Collections"
          title="Curated portfolios of architectural excellence"
          lead="Each collection tells a story — a shared sensibility, a common thread of design, atmosphere, or way of living."
        />

        <div className="grid grid-cols-1 items-start gap-x-6 gap-y-14 md:grid-cols-2">
          {collections.map((collection, i) => {
            const collectionVillas = villas.filter((v) => collection.villaIds.includes(v.id));
            const coverImage = collectionVillas[0]?.image;
            const count = `${collectionVillas.length} villa${collectionVillas.length !== 1 ? "s" : ""}`;

            return (
              <div key={collection.id}>
                <MediaTile
                  to={`/collections/${collection.id}`}
                  src={coverImage}
                  alt={collection.name}
                  title={collection.name}
                  meta={count}
                  ratio={ratios[i % ratios.length]}
                  priority={i < 2}
                  className="w-full"
                />
                <Text variant="small" tone="soft" className="mt-1.5">
                  {collection.description}
                </Text>
                <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
                  {collectionVillas.map((v) => (
                    <Link key={v.id} to={`/villa/${v.id}`} className="group w-24 shrink-0">
                      <img src={v.image} alt={v.name} className="aspect-[3/2] w-full rounded-chip object-cover transition-opacity duration-base group-hover:opacity-80" loading="lazy" />
                      <p className="mt-1 truncate text-caption text-ink-soft">{v.name}</p>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  </PageLayout>
);

export default CollectionsPage;
