import PageLayout from "@/components/PageLayout";
import { feelingTabs } from "@/lib/feeling-tabs";
import { photos } from "@/data/taste/imagery";
import { TakeQuizCta } from "@/components/taste/ProfileSections";
import { FeedItem, ListingCard, ListingGrid, ListingHeader, usePhone } from "@/design-system";
import { profiles } from "@/data/taste/profiles";
import { usePageTitle } from "@/hooks/use-page-title";

const ProfilesPage = () => {
  const phone = usePhone();
  usePageTitle("The nine tastes · archtaste");
  return (
    <PageLayout tabs={feelingTabs({ label: "Tastes", to: "/profiles", active: true })}>
      <div className="pb-section">
        <ListingHeader title="Nine ways of loving a place." lead="Most people are a blend. The quiz finds your primary taste and the one that quietly influences it." />
        <div className="border-t border-ink/10 px-gutter pt-6">
          {phone ? (
            <div className="flex flex-col gap-6">
              {profiles.map((p, i) => (
                <FeedItem key={p.id} to={`/p/${p.id}`} image={photos[p.hero].src} title={p.name} subtitle={p.tagline} priority={i === 0} />
              ))}
            </div>
          ) : (
            <ListingGrid>
              {profiles.map((p, i) => (
                <ListingCard key={p.id} to={`/p/${p.id}`} image={photos[p.hero].src} name={p.name} meta={p.tagline} priority={i < 3} />
              ))}
            </ListingGrid>
          )}
        </div>
      </div>
      <TakeQuizCta heading="Find out which one is yours." lead="Twelve images, about two minutes, no sign-up." />
    </PageLayout>
  );
};

export default ProfilesPage;
