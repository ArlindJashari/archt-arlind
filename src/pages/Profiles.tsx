import PageLayout from "@/components/PageLayout";
import { feelingTabs } from "@/lib/feeling-tabs";
import { photos } from "@/data/taste/imagery";
import { TakeQuizCta } from "@/components/taste/ProfileSections";
import { ListingCard, ListingGrid, ListingHeader } from "@/design-system";
import { profiles } from "@/data/taste/profiles";
import { usePageTitle } from "@/hooks/use-page-title";

const ProfilesPage = () => {
  usePageTitle("The nine tastes · archtaste");
  return (
    <PageLayout tabs={feelingTabs({ label: "Tastes", to: "/profiles", active: true })}>
      <div className="pb-section">
        <ListingHeader title="Nine ways of loving a place." lead="Most people are a blend. The quiz finds your primary taste and the one that quietly influences it." />
        <div className="border-t border-ink/10 px-6 pt-6 max-sm:px-gutter">
          <ListingGrid>
            {profiles.map((p, i) => (
              <ListingCard key={p.id} to={`/p/${p.id}`} image={photos[p.hero].src} name={p.name} meta={p.tagline} priority={i < 3} />
            ))}
          </ListingGrid>
        </div>
      </div>
      <TakeQuizCta heading="Find out which one is yours." lead="Twelve images, about two minutes, no sign-up." />
    </PageLayout>
  );
};

export default ProfilesPage;
