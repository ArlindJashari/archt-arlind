import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ChevronLeft, X } from "lucide-react";
import { Button, Logo, StepBar, Text, cn } from "@/design-system";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { questions } from "@/data/taste/questions";
import { photos } from "@/data/taste/imagery";
import type { Answers } from "@/lib/taste-engine";
import { clearProgress, loadProgress, saveProgress, saveResult } from "@/lib/taste-store";
import { track } from "@/lib/analytics";

const ADVANCE_MS = 340;

const QuizPage = () => {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Answers>(() => loadProgress()?.answers ?? {});
  const [step, setStep] = useState(() => {
    const saved = loadProgress()?.step ?? 0;
    return Math.min(Math.max(saved, 0), questions.length - 1);
  });
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<number>();

  const q = questions[step];
  const picked = answers[q.id] ?? [];
  const isLast = step === questions.length - 1;

  useEffect(() => {
    track("quiz_start", { resumed: Object.keys(loadProgress()?.answers ?? {}).length > 0 });
    return () => window.clearTimeout(timer.current);
  }, []);

  useEffect(() => saveProgress(answers, step), [answers, step]);

  // Warm the next screen's images so the transition never shows empty frames.
  useEffect(() => {
    const next = questions[step + 1];
    next?.options.forEach((o) => {
      const img = new Image();
      img.src = photos[o.photo].src;
    });
  }, [step]);

  const finish = useCallback(
    (final: Answers) => {
      saveResult(final);
      clearProgress();
      track("quiz_complete", { questions: questions.length });
      navigate("/result");
    },
    [navigate]
  );

  const goTo = useCallback((next: number) => {
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      setStep(next);
      setLeaving(false);
    }, ADVANCE_MS);
  }, []);

  const choose = (optionId: string) => {
    if (leaving) return;
    if (q.max === 1) {
      const next = { ...answers, [q.id]: [optionId] };
      setAnswers(next);
      track("quiz_answer", { question: q.id, step: step + 1 });
      if (isLast) finish(next);
      else goTo(step + 1);
      return;
    }
    const current = answers[q.id] ?? [];
    const next = current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId].slice(-q.max);
    setAnswers({ ...answers, [q.id]: next });
  };

  const advanceMulti = () => {
    track("quiz_answer", { question: q.id, step: step + 1 });
    if (isLast) finish(answers);
    else goTo(step + 1);
  };

  const count = q.options.length;

  return (
    <div className="flex h-[100dvh] flex-col bg-canvas text-ink">
      <header className="mx-auto w-full max-w-5xl px-gutter pt-4">
        <div className="flex h-10 items-center justify-between">
          {step > 0 ? (
            <Button variant="ghost" size="icon" shape="pill" aria-label="Previous question" onClick={() => !leaving && goTo(step - 1)}>
              <ChevronLeft className="size-5" />
            </Button>
          ) : (
            <Button asChild variant="ghost" size="icon" shape="pill" aria-label="Leave the quiz">
              <Link to="/quiz">
                <X className="size-5" />
              </Link>
            </Button>
          )}
          <Link to="/" aria-label="archtaste home">
            <Logo />
          </Link>
          <Text variant="small" tone="soft" className="w-10 text-right tabular-nums" aria-live="polite">
            {String(step + 1).padStart(2, "0")}/{questions.length}
          </Text>
        </div>
        <StepBar total={questions.length} current={step} className="mt-3" />
      </header>

      <main
        key={q.id}
        className={cn(
          "mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-gutter pb-5 pt-6 transition-[opacity,transform] duration-base ease-ds-out md:pb-8 md:pt-10",
          leaving ? "translate-y-2 opacity-0" : "animate-ds-rise"
        )}
      >
        <Text as="h1" variant="headline" balance className="max-w-xl">
          {q.prompt}
        </Text>

        <div
          role="group"
          aria-label={q.prompt}
          className={cn(
            "mt-5 grid min-h-0 flex-1 gap-2 md:gap-3",
            count === 5 ? "grid-cols-2 grid-rows-3 md:grid-cols-5 md:grid-rows-1" : "grid-cols-2 grid-rows-2 md:grid-cols-4 md:grid-rows-1"
          )}
        >
          {q.options.map((o, i) => {
            const selected = picked.includes(o.id);
            return (
              <button
                key={o.id}
                type="button"
                aria-pressed={selected}
                onClick={() => choose(o.id)}
                className={cn(
                  "group relative min-h-0 overflow-hidden rounded-tile text-left outline-none transition-[transform,box-shadow] duration-base ease-ds-out",
                  "focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                  selected && "ring-2 ring-ink ring-offset-2 ring-offset-canvas",
                  count === 5 && i === 4 && "col-span-2 md:col-span-1"
                )}
              >
                <TastePhoto
                  id={o.photo}
                  eager={step === 0}
                  className="absolute inset-0"
                  imgClassName="transition-transform duration-slow ease-ds-out group-hover:scale-[1.04] group-active:scale-[1.02]"
                />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-deep/80 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-3 text-small font-semibold leading-snug text-on-image md:p-4">{o.label}</span>
                <span
                  aria-hidden
                  className={cn(
                    "absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-canvas text-ink transition-[opacity,transform] duration-base ease-ds-out",
                    selected ? "scale-100 opacity-100" : "scale-75 opacity-0"
                  )}
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex h-12 items-center justify-center">
          {q.max === 2 ? (
            <Button size="lg" className="w-full md:w-auto md:min-w-64" disabled={picked.length === 0 || leaving} onClick={advanceMulti}>
              {isLast ? "Reveal my taste" : "Continue"}
            </Button>
          ) : (
            <Text variant="caption" tone="subtle">
              Tap the one that draws you in.
            </Text>
          )}
        </div>
      </main>
    </div>
  );
};

export default QuizPage;
