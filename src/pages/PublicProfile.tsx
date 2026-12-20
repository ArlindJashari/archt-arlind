import { useEffect, useMemo } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { ProfileFacts, ProfileGallery, ProfileHero, TakeQuizCta } from "@/components/taste/ProfileSections";
import { VillaCardListing } from "@/components/VillaResult";
import { Button, Container, ListingGrid, Section, Text } from "@/design-system";
import { identityById, identityForProfileId } from "@/data/taste/identities";
import { profiles } from "@/data/taste/profiles";
import { rankVillasForIdentity } from "@/lib/identity-matching";
import { track } from "@/lib/analytics";
import { usePageTitle } from "@/hooks/use-page-title";

const PublicProfilePage = () => {
  const { id } = useParams();
  const identity = id ? identityById(id) ?? identityForProfileId(id) : undefined;
  const profile = useMemo(() => {
    if (!identity) return undefined;
    const source = profiles.find((item) => identity.profileIds.includes(item.id));
    if (!source) return undefined;
    return {
      ...source,
      id: identity.id,
      name: identity.name,
      tagline: identity.tagline,
      description: identity.description,
      hero: identity.hero,
      gallery: identity.gallery,
    };
  }, [identity]);
  const matches = useMemo(() => identity ? rankVillasForIdentity(identity).slice(0, 3) : [], [identity]);

  usePageTitle(identity ? identity.name + " · archtaste" : "archtaste");

  useEffect(() => {
    if (identity) track("identity_profile_view", { identity: identity.id });
  }, [identity]);

  if (!identity || !profile) return <Navigate to="/profiles" replace />;

  return (
    <PageLayout>
      <ProfileHero profile={profile} eyebrow="A spatial identity">
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="inverse" size="lg">
            <Link to="/quiz/play">Discover your own identity</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to={"/matches?identity=" + identity.id}>See matching villas</Link>
          </Button>
        </div>
      </ProfileHero>

      <Section>
        <Container>
          <Text variant="headline" balance className="max-w-2xl">{identity.insight}</Text>
        </Container>
      </Section>

      <ProfileFacts profile={profile} />
      <ProfileGallery profile={profile} />

      <Section>
        <Container>
          <div className="mb-8">
            <Text as="h2" variant="headline">Houses with this character.</Text>
            <Text variant="small" tone="soft" className="mt-2">
              A first look at villas that express the {identity.name} identity.
            </Text>
          </div>
          <ListingGrid>
            {matches.map((match, index) => (
              <li key={match.villa.id} className="min-w-0">
                <VillaCardListing villa={match.villa} priority={index < 2} to={"/villa/" + match.villa.id + "?identity=" + identity.id + "&source=profile"} />
                <Text variant="caption" tone="soft" className="mt-2">{match.reason}</Text>
              </li>
            ))}
          </ListingGrid>
        </Container>
      </Section>

      <TakeQuizCta
        heading="Which spatial identity is yours?"
        lead="Twelve visual scenes, about two minutes. Find the architecture and atmosphere that speak to you."
      />
    </PageLayout>
  );
};

export default PublicProfilePage;
