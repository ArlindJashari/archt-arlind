import PageLayout from "@/components/PageLayout";
import { feelingTabs } from "@/lib/feeling-tabs";
import { editorialArticles } from "@/data/villas";
import { FeedItem, ListingCard, ListingGrid, ListingHeader, usePhone } from "@/design-system";

const JournalPage = () => {
  const phone = usePhone();
  return (
  <PageLayout tabs={feelingTabs({ label: "Journal", to: "/journal", active: true })}>
    <div className="pb-section">
      <ListingHeader title="Inspiration for the architecturally minded traveller" lead="Stories about space, light, material, and the art of living well in beautiful places." />
      <div className="border-t border-ink/10 px-6 pt-6 max-sm:px-gutter">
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
