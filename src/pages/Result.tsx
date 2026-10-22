import { useEffect, useMemo } from "react";
import { Link, Navigate } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { Button, Container, Eyebrow, Section, Text } from "@/design-system";
import { DominantPreferences, EvidenceChips, ProfileFacts, ProfileGallery, ProfileHero } from "@/components/taste/ProfileSections";
import { ShareCardPanel } from "@/components/taste/ShareCardPanel";
import { SubscribeForm } from "@/components/taste/SubscribeForm";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { evidenceFor, isComplete, resolveResult } from "@/lib/taste-engine";
import { clearProgress, clearResult, loadResult } from "@/lib/taste-store";
import { getInviteVariant, track } from "@/lib/analytics";
import { usePageTitle } from "@/hooks/use-page-title";

const ResultPage = () => {
  const stored = useMemo(() => loadResult(), []);
  const answers = stored?.answers;
  const valid = !!answers && isComplete(answers);
  const result = useMemo(() => (valid ? resolveResult(answers!) : null), [valid, answers]);
  const variant = useMemo(() => getInviteVariant(), []);

  usePageTitle(result ? `${result.primary.name} · Your taste profile · archtaste` : "archtaste");

  useEffect(() => {
    if (result) track("result_view", { profile: result.primary.id, secondary: result.secondary?.id, variant });
  }, [result, variant]);

  if (!result || !answers) return <Navigate to="/quiz/play" replace />;
  const { primary, secondary } = result;

  const subscribe = <SubscribeForm result={result} answers={answers} />;

  return (
    <PageLayout>
      <ProfileHero profile={primary} secondary={secondary} eyebrow="Your taste in places">
        <Button asChild variant="inverse" size="lg">
          <a href="#share">Share your profile</a>
        </Button>
      </ProfileHero>

      <Section>
        <Container>
          <div className="grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-20">
            <div>
              <Text variant="headline" balance className="max-w-xl">
                {primary.description}
              </Text>
              <div className="mt-8">
                <Eyebrow className="mb-3">
                  Why this profile
                </Eyebrow>
                <EvidenceChips traits={evidenceFor(result.vector, primary)} />
              </div>
              {secondary && (
                <div className="mt-10 flex max-w-md items-center gap-4 rounded-tile bg-canvas-sunk p-4">
                  <TastePhoto id={secondary.hero} className="size-20 shrink-0 rounded-tile" />
                  <div>
                    <Eyebrow>
                      Secondary influence
                    </Eyebrow>
                    <Text variant="title">{secondary.name}</Text>
                    <Text variant="caption" tone="soft">
                      {secondary.tagline}
                    </Text>
                  </div>
                </div>
              )}
            </div>
            <DominantPreferences dominant={result.dominant} />
          </div>
        </Container>
      </Section>

      {variant === "early" && (
        <Section className="pt-0 md:pt-0">
          <Container>{subscribe}</Container>
        </Section>
      )}

      <ProfileFacts profile={primary} />
      <ProfileGallery profile={primary} />

      <Section id="share">
        <Container>
          <Text variant="headline" balance className="mb-3 max-w-xl">
            Keep it. Share it.
          </Text>
          <Text variant="body" tone="soft" className="mb-10 max-w-md">
            Your profile as an Archtaste card, made for Stories, WhatsApp and your feed.
          </Text>
          <ShareCardPanel profile={primary} secondary={secondary} />
        </Container>
      </Section>

      {variant === "late" && (
        <Section className="pt-0 md:pt-0">
          <Container>{subscribe}</Container>
        </Section>
      )}

      <Section tone="sunk" className="py-14 md:py-20">
        <Container className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <Text variant="caption" tone="soft" className="max-w-xl">
            This is a taste profile, a playful way of reading your preferences in architecture, interiors and travel. It isn't a psychological assessment. Your answers are kept on this device unless you subscribe.
          </Text>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                clearResult();
                clearProgress();
                window.location.assign("/quiz/play");
              }}
            >
              Retake the quiz
            </Button>
            <Button asChild variant="ghost">
              <Link to="/profiles">All profiles</Link>
            </Button>
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default ResultPage;
