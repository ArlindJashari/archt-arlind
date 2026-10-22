import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { ProfileFacts, ProfileGallery, ProfileHero, TakeQuizCta } from "@/components/taste/ProfileSections";
import { Button, Container, Section, Text } from "@/design-system";
import { Link } from "react-router-dom";
import { profileById } from "@/data/taste/profiles";
import { track } from "@/lib/analytics";
import { usePageTitle } from "@/hooks/use-page-title";

/** The page a shared card or link lands on: one profile, no quiz state, one invitation. */
const PublicProfilePage = () => {
  const { id } = useParams();
  const profile = id ? profileById(id) : undefined;
  usePageTitle(profile ? `${profile.name} · archtaste` : "archtaste");

  useEffect(() => {
    if (profile) track("profile_view", { profile: profile.id });
  }, [profile]);

  if (!profile) return <Navigate to="/profiles" replace />;

  return (
    <PageLayout>
      <ProfileHero profile={profile} eyebrow="A taste in places">
        <Button asChild variant="inverse" size="lg">
          <Link to="/quiz?utm_source=profile">Discover your own taste</Link>
        </Button>
      </ProfileHero>
      <Section>
        <Container>
          <Text variant="headline" balance className="max-w-2xl">
            {profile.description}
          </Text>
        </Container>
      </Section>
      <ProfileFacts profile={profile} />
      <ProfileGallery profile={profile} />
      <TakeQuizCta heading="Which taste is yours?" lead="Twelve images, about two minutes, no sign-up. See which of nine taste profiles you are." />
    </PageLayout>
  );
};

export default PublicProfilePage;
