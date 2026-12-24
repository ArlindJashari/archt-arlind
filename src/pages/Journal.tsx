import PageLayout from "@/components/PageLayout";
import { feelingTabs } from "@/lib/feeling-tabs";
import { editorialArticles } from "@/data/villas";
import { FeedItem, ListingCard, ListingGrid, ListingHeader, usePhone } from "@/design-system";

const JournalPage = () => {
  const phone = usePhone();
  return (
  <PageLayout tabs={feelingTabs({ label: "Journal", to: "/journal", active: true })}>
    <div className="pb-section">
      <ListingHeader title="Where to go for the architecture" lead="Guides to the houses we like, and why we like them." />
      <div className="border-t border-ink/10 px-gutter pt-stack max-sm:pt-0">
        {phone ? (
          <div className="flex flex-col gap-6">
            {editorialArticles.map((article, i) => (
              <FeedItem key={article.title} image={article.image} title={article.title} subtitle={article.subtitle} priority={i === 0} />
            ))}
          </div>
        ) : (
          <ListingGrid>
            {editorialArticles.map((article, i) => (
              <ListingCard key={article.title} image={article.image} name={article.title} meta={article.subtitle} priority={i < 3} />
            ))}
          </ListingGrid>
        )}
      </div>
    </div>
  </PageLayout>
  );
};

export default JournalPage;
