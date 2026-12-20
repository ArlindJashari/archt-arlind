import { useEffect, useMemo } from "react";
import { Link, Navigate } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { ProfileHero, DominantPreferences, EvidenceChips } from "@/components/taste/ProfileSections";
import { ShareCardPanel } from "@/components/taste/ShareCardPanel";
import { Button, Container, Eyebrow, Section, Text } from "@/design-system";
import { loadResult, clearProgress } from "@/lib/taste-store";
import { resolveResult, evidenceFor } from "@/lib/taste-engine";
import { identityAxes, identityProfile, resolveIdentity } from "@/lib/identity-matching";
import { track } from "@/lib/analytics";
import { usePageTitle } from "@/hooks/use-page-title";

const ResultPage = () => {
  const data = useMemo(() => {
    const stored = loadResult();
    if (!stored) return null;
    const result = resolveResult(stored.answers);
    const resolved = resolveIdentity(result);
    return {
      result,
      resolved,
      axes: identityAxes(result.vector),
      profile: identityProfile(resolved.primary, result),
      secondary: resolved.secondary ? identityProfile(resolved.secondary, result) : undefined,
    };
  }, []);

  usePageTitle(data ? data.resolved.primary.name + " · your spatial identity · archtaste" : "Your spatial identity · archtaste");

  useEffect(() => {
    if (data) track("identity_reveal", { identity: data.resolved.primary.id });
  }, [data]);

  if (!data) return <Navigate to="/quiz/play" replace />;

  const evidence = evidenceFor(data.result.vector, data.result.primary);

  return (
    <PageLayout>
      <ProfileHero profile={data.profile} secondary={data.secondary} eyebrow="Your spatial identity">
        <Button asChild variant="inverse" size="lg">
          <Link to="/matches?source=quiz">See your villa matches</Link>
        </Button>
      </ProfileHero>

      <Section>
        <Container>
          <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)] md:gap-16">
            <div>
              <Eyebrow className="mb-4">What your choices reveal</Eyebrow>
              <Text variant="headline" balance>{data.resolved.primary.insight}</Text>
              <Text variant="small" tone="soft" className="mt-5">
                Your identity is a creative reading of the spaces and moments you chose, not a psychological assessment.
              </Text>
              <div className="mt-8">
                <Eyebrow className="mb-4">The details behind your identity</Eyebrow>
                <EvidenceChips traits={evidence} />
              </div>
            </div>

            <div>
              <Eyebrow className="mb-4">Your four spatial axes</Eyebrow>
              <ul className="flex flex-col gap-5">
                {data.axes.map((axis) => (
                  <li key={axis.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <Text variant="small" weight="semibold">{axis.label}</Text>
                      <Text variant="caption" tone="soft">{axis.low} · {axis.high}</Text>
                    </div>
                    <div className="relative mt-2 h-1 rounded-full bg-ink/10">
                      <div className="absolute inset-y-0 left-0 rounded-full bg-ink" style={{ width: axis.score + "%" }} />
                    </div>
                    <div className="mt-1 flex justify-between text-micro text-ink-soft">
                      <span>{axis.low}</span><span>{axis.high}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t border-ink/10 pt-8">
            <DominantPreferences dominant={data.result.dominant} limit={5} />
          </div>
        </Container>
      </Section>

      <Section tone="sunk">
        <Container>
          <Eyebrow className="mb-6">A card to share</Eyebrow>
          <ShareCardPanel profile={data.profile} secondary={data.secondary} />
        </Container>
      </Section>

      <Section>
        <Container className="flex flex-wrap items-center justify-between gap-4">
          <Button asChild size="lg">
            <Link to="/matches?source=quiz">See your villa matches</Link>
          </Button>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/quiz/play" onClick={clearProgress} className="min-h-11 inline-flex items-center text-small underline-offset-4 hover:underline">Retake the quiz</Link>
            <Link to="/collections" className="min-h-11 inline-flex items-center text-small underline-offset-4 hover:underline">The full collection</Link>
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default ResultPage;
