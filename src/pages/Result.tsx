import { useEffect, useMemo } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { Button, Caption, Chip, Container, Eyebrow, ImageFrame, Section, Text } from "@/design-system";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { tasteQuestions, choiceFor } from "@/data/taste/quiz";
import { answeredCount, answersOf, clearQuizDraft, describeProfile, loadTasteProfile } from "@/lib/taste-profile";
import { track } from "@/lib/analytics";
import { usePageTitle } from "@/hooks/use-page-title";

/**
 * /result: the guest's Taste Profile, read from their own answers: a short description written from them, then
 * every dimension with what was chosen (or that it was skipped), each with a way back into the quiz to change it.
 */
const ResultPage = () => {
  const navigate = useNavigate();
  const profile = useMemo(() => loadTasteProfile(), []);
  usePageTitle("Your taste profile · archtaste");

  useEffect(() => {
    if (profile) track("result_view", { answered: answeredCount(profile), skipped: profile.skipped.length });
  }, [profile]);

  if (!profile) return <Navigate to="/quiz/play" replace />;

  const answered = answeredCount(profile);
  const retake = () => {
    // The finished profile stays until the new answers are finished.
    clearQuizDraft();
    navigate("/quiz/play");
  };

  return (
    <PageLayout>
      <Section>
        <Container>
          <Eyebrow className="mb-4">Your taste profile</Eyebrow>
          <Text variant="headline" balance className="max-w-3xl">
            {describeProfile(profile)}
          </Text>
          <Caption className="mt-5">
            From {answered} of {tasteQuestions.length} answers{profile.skipped.length ? ` · ${profile.skipped.length} skipped` : ""}
          </Caption>
        </Container>
      </Section>

      <Section className="pt-0 md:pt-0">
        <Container>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {tasteQuestions.map((q, i) => {
              const values = answersOf(profile, q.dimension);
              const choices = values.map((v) => choiceFor(q.dimension, v)).filter((c): c is NonNullable<typeof c> => !!c);
              return (
                <li key={q.dimension} className="flex flex-col">
                  {/* The photographs chosen, side by side; a quiet frame when the question was skipped. */}
                  <div className="grid grid-cols-2 gap-2">
                    {choices.length ? (
                      choices.map((c) => (
                        <ImageFrame key={c.value} className={choices.length === 1 ? "col-span-2 aspect-[16/10]" : "aspect-[4/5]"}>
                          <TastePhoto id={c.photo} className="size-full" />
                        </ImageFrame>
                      ))
                    ) : (
                      <div className="col-span-2 flex aspect-[16/10] items-center justify-center rounded-frame border border-dashed border-ink/15">
                        <Caption>{profile.skipped.includes(q.dimension) ? "Skipped" : "Not answered"}</Caption>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <Eyebrow>{q.name}</Eyebrow>
                    <Button asChild variant="ghost" size="sm" shape="pill">
                      <Link to={`/quiz/play?edit=1&step=${i + 1}`} onClick={() => clearQuizDraft()} aria-label={`Change ${q.name.toLowerCase()}`}>
                        Change
                      </Link>
                    </Button>
                  </div>
                  {choices.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {choices.map((c) => (
                        <Chip key={c.value} variant="soft">
                          {c.label}
                        </Chip>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Container>
      </Section>

      <Section tone="sunk" className="py-14 md:py-20">
        <Container className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <Text variant="caption" tone="soft" className="max-w-xl">
            Your profile is kept on this device. It reads your preferences in places, architecture and travel, and we'll use it to match you with places as the collection grows.
          </Text>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/collections">
                Explore the collections <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button variant="outline" onClick={retake}>
              Retake the quiz
            </Button>
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default ResultPage;
