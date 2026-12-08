import PageLayout from "@/components/PageLayout";
import { editorialArticles } from "@/data/villas";
import { Container, FeedItem, MediaTile, PageHeader, Section, usePhone } from "@/design-system";

const JournalPage = () => {
  const phone = usePhone();
  return (
  <PageLayout>
    <Section>
      <Container>
        <PageHeader
          eyebrow="Journal"
          title="Inspiration for the architecturally minded traveller"
          lead="Stories about space, light, material, and the art of living well in beautiful places."
        />

        {phone ? (
          <div className="flex flex-col gap-6">
            {editorialArticles.map((article, i) => (
              <FeedItem key={article.title} image={article.image} title={article.title} subtitle={article.subtitle} priority={i === 0} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-x-6 gap-y-12 md:grid-cols-2">
            {editorialArticles.map((article, i) => (
              <MediaTile
                key={article.title}
                src={article.image}
                alt={article.title}
                title={article.title}
                meta={article.subtitle}
                ratio={i === 0 ? 2.3 : i % 2 ? 1.3 : 1.1}
                className={i === 0 ? "w-full md:col-span-2" : "w-full"}
              />
            ))}
          </div>
        )}
      </Container>
    </Section>
  </PageLayout>
  );
};

export default JournalPage;
