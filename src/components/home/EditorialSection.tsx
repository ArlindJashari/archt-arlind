import { editorialArticles } from "@/data/villas";
import { Container, MediaTile, Section, SectionHeader } from "@/design-system";

const ratios = [1.4, 1.1, 1.4];

const EditorialSection = () => (
  <Section>
    <Container>
      <SectionHeader title="From the journal" action={{ label: "See all our latest stories →", to: "/journal" }} />

      <div className="grid grid-cols-1 items-start gap-x-5 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {editorialArticles.slice(0, 3).map((article, i) => (
          <MediaTile key={article.title} src={article.image} alt={article.title} title={article.title} meta={article.subtitle} ratio={ratios[i % ratios.length]} className="w-full" />
        ))}
      </div>
    </Container>
  </Section>
);

export default EditorialSection;
