import PageLayout from "@/components/PageLayout";
import { photos } from "@/data/taste/imagery";
import { identities } from "@/data/taste/identities";
import { ListingCard, ListingGrid, ListingHeader } from "@/design-system";
import { usePageTitle } from "@/hooks/use-page-title";

const ProfilesPage = () => {
  usePageTitle("Eight spatial identities · archtaste");
  return (
    <PageLayout>
      <div className="pb-section">
        <ListingHeader
          title="Eight ways of loving a place."
          lead="Twelve visual scenes reveal which spatial identity is closest to you. Most people carry traces of more than one."
        />
        <div className="border-t border-ink/10 px-6 pt-6 max-sm:px-gutter">
          <ListingGrid>
            {identities.map((identity, index) => (
              <ListingCard
                key={identity.id}
                to={"/p/" + identity.id}
                image={photos[identity.hero].src}
                name={identity.name}
                meta={identity.tagline}
                priority={index < 3}
              />
            ))}
          </ListingGrid>
        </div>
      </div>
    </PageLayout>
  );
};

export default ProfilesPage;
