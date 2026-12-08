import { useEffect, useMemo } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { Caption, ListingGrid, Text, TextLink, TextSplit } from "@/design-system";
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

  const first = tasteQuestions.flatMap((q) => answersOf(profile, q.dimension).map((v) => choiceFor(q.dimension, v)?.photo)).find((p) => !!p);

  return (
    <PageLayout>
      <header className="mx-auto max-w-2xl px-6 py-12 text-center max-sm:py-8">
        <Text variant="small">Your taste profile</Text>
        <Text as="h1" variant="lead" balance className="mt-4">
          {describeProfile(profile)}
        </Text>
        <Caption className="mt-5">
          From {answered} of {tasteQuestions.length} answers{profile.skipped.length ? ` · ${profile.skipped.length} skipped` : ""}
        </Caption>
      </header>

      <div className="px-6 pb-12 max-sm:px-4">
        <ListingGrid>
          {tasteQuestions.map((q, i) => {
            const choices = answersOf(profile, q.dimension)
              .map((v) => choiceFor(q.dimension, v))
              .filter((c): c is NonNullable<typeof c> => !!c);
            return (
              <li key={q.dimension} className="min-w-0">
                {/* The photographs chosen share one portrait frame; a quiet one when the question was skipped. */}
                <div className="flex aspect-[395/482] gap-px overflow-hidden bg-canvas-sunk">
                  {choices.length ? (
                    choices.map((c) => <TastePhoto key={c.value} id={c.photo} className="h-full min-w-0 flex-1" />)
                  ) : (
                    <Caption className="m-auto">{profile.skipped.includes(q.dimension) ? "Skipped" : "Not answered"}</Caption>
                  )}
                </div>
                <Text variant="small" className="mt-3">
                  {q.name}
                </Text>
                {choices.length > 0 && (
                  <Text variant="caption" tone="soft" className="mt-1 font-light">
                    {choices.map((c) => c.label).join(" · ")}
                  </Text>
                )}
                <Link to={`/quiz/play?edit=1&step=${i + 1}`} onClick={() => clearQuizDraft()} aria-label={`Change ${q.name.toLowerCase()}`} className="inline-flex min-h-11 items-center text-small font-medium underline-offset-4 hover:underline">
                  Change
                </Link>
              </li>
            );
          })}
        </ListingGrid>
      </div>

      <TextSplit title="Places to match it" media={<TastePhoto id={first ?? "olivePool"} className="size-full" />}>
        <Text variant="small">Your profile is kept on this device. It reads your preferences in places, architecture and travel, and we'll use it to match you with places as the collection grows.</Text>
        <TextLink to="/collections">Explore the collections</TextLink>
        <button type="button" onClick={retake} className="inline-flex min-h-11 items-center text-small font-medium underline-offset-4 hover:underline">
          Retake the quiz
        </button>
      </TextSplit>
    </PageLayout>
  );
};

export default ResultPage;
