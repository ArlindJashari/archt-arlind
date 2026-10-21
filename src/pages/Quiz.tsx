import { useState } from "react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { quizQuestions, calculateResults } from "@/data/quiz";
import { villas } from "@/data/villas";
import { Button, ChoiceCard, Container, MediaTile, PageHeader, Section, StepBar, Text } from "@/design-system";

const ratios = [1.3, 1.05, 1.05, 1.3];

const QuizPage = () => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ReturnType<typeof calculateResults> | null>(null);

  const handleAnswer = (questionId: string, value: string) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    if (step < quizQuestions.length - 1) {
      setTimeout(() => setStep(step + 1), 300);
    } else {
      setTimeout(() => setResult(calculateResults(newAnswers)), 500);
    }
  };

  const matchedVillas = result
    ? villas.filter((v) => v.archetype === result.primary || v.secondaryArchetype === result.primary || v.archetype === result.secondary)
    : [];

  if (result) {
    return (
      <PageLayout>
        <Section>
          <Container className="max-w-4xl animate-fade-in">
            <PageHeader
              align="center"
              eyebrow="Your taste profile"
              title={
                <>
                  {result.primary}
                  {result.secondary && <span className="text-ink-ghost"> with {result.secondary}</span>}
                </>
              }
              lead={`“${result.description}”`}
            />

            <Text variant="title" as="h2" className="mb-6">
              Your recommended villas
            </Text>
            <div className="grid grid-cols-1 items-start gap-x-6 gap-y-10 md:grid-cols-2">
              {matchedVillas.slice(0, 4).map((villa, i) => (
                <MediaTile
                  key={villa.id}
                  to={`/villa/${villa.id}`}
                  src={villa.image}
                  alt={villa.name}
                  title={villa.name}
                  meta={`${villa.location}, ${villa.country}`}
                  detail={villa.archetype}
                  ratio={ratios[i % ratios.length]}
                  className="w-full"
                />
              ))}
            </div>

            <div className="mt-16 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link to="/explore">Explore all villas</Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  setStep(0);
                  setAnswers({});
                  setResult(null);
                }}
              >
                Retake quiz
              </Button>
            </div>
          </Container>
        </Section>
      </PageLayout>
    );
  }

  const question = quizQuestions[step];

  return (
    <PageLayout>
      <Section className="flex min-h-[calc(100svh-5rem)] flex-col justify-center">
        <Container className="max-w-2xl">
          <StepBar total={quizQuestions.length} current={step} className="mb-12" />

          <Text variant="micro" tone="subtle" className="mb-4 uppercase">
            Question {step + 1} of {quizQuestions.length}
          </Text>
          <Text variant="headline" as="h1" balance className="mb-10 animate-fade-in" key={question.id}>
            {question.question}
          </Text>

          <div className="flex animate-fade-in flex-col gap-3" key={`opts-${question.id}`}>
            {question.options.map((option) => (
              <ChoiceCard key={option.value} selected={answers[question.id] === option.value} onClick={() => handleAnswer(question.id, option.value)}>
                {option.label}
              </ChoiceCard>
            ))}
          </div>

          {step > 0 && (
            <Button variant="ghost" size="sm" className="-ml-3.5 mt-8" onClick={() => setStep(step - 1)}>
              ← Previous
            </Button>
          )}
        </Container>
      </Section>
    </PageLayout>
  );
};

export default QuizPage;
