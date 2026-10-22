import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { TakeQuizCta } from "@/components/taste/ProfileSections";
import { ImageFrame, Container, PageHeader, Section, Text } from "@/design-system";
import { profiles } from "@/data/taste/profiles";
import { usePageTitle } from "@/hooks/use-page-title";

const ProfilesPage = () => {
  usePageTitle("The nine tastes · archtaste");
  return (
    <PageLayout>
      <Section>
        <Container>
          <PageHeader eyebrow="The nine tastes" title="Nine ways of loving a place." lead="Most people are a blend. The quiz finds your primary taste and the one that quietly influences it." />
          <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
            {profiles.map((p) => (
              <li key={p.id}>
                <Link to={`/p/${p.id}`} className="group block">
                  <ImageFrame className="aspect-[3/4]">
                    <TastePhoto id={p.hero} className="h-full w-full" imgClassName="transition-transform duration-slow ease-ds-out group-hover:scale-105" />
                  </ImageFrame>
                  <Text variant="title" className="mt-4">
                    {p.name}
                  </Text>
                  <Text variant="small" tone="soft">
                    {p.tagline}
                  </Text>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <TakeQuizCta heading="Find out which one is yours." lead="Twelve images, about two minutes, no sign-up." />
    </PageLayout>
  );
};

export default ProfilesPage;
