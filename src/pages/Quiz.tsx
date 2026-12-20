import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { ImageFrame, Button, LogoMark, StepBar, Text, cn, usePhone } from "@/design-system";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { RevealInterlude } from "@/components/taste/RevealInterlude";
import { questions } from "@/data/taste/questions";
import { photos, type PhotoId } from "@/data/taste/imagery";
import type { Answers } from "@/lib/taste-engine";
import { clearProgress, saveProgress, saveResult, loadProgress } from "@/lib/taste-store";
import { track } from "@/lib/analytics";

const ADVANCE_MS = 360;
const REVEAL_MS = 1900;
const BLOCKED_MS = 1800;

const QuizPage = () => {
  const navigate = useNavigate();
  const phone = usePhone();
  const [initial] = useState(() => {
    const saved = loadProgress();
    return {
      answers: saved?.answers ?? {},
      step: Number.isInteger(saved?.step) && saved!.step >= 0 && saved!.step < questions.length ? saved!.step : 0,
    };
  });
  const [answers, setAnswers] = useState<Answers>(initial.answers);
  const [step, setStep] = useState(initial.step);
  const [leaving, setLeaving] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [revealing, setRevealing] = useState<PhotoId[] | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const blockTimer = useRef<number | undefined>(undefined);
  const finished = useRef(false);

  const q = questions[step];
  const picked = answers[q.id] ?? [];
  const isLast = step === questions.length - 1;
  const answeredCount = questions.filter((question) => (answers[question.id]?.length ?? 0) > 0).length;

  useEffect(() => {
    track("quiz_start", { resumed: step > 0 || Object.keys(answers).length > 0, version: 2 });
    return () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(blockTimer.current);
    };
    // The start event is sent once on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!finished.current) saveProgress(answers, step);
  }, [answers, step]);

  useEffect(() => setBlocked(false), [step]);

  useEffect(() => {
    questions[step + 1]?.options.forEach((option) => {
      const img = new Image();
      img.src = photos[option.photo].src;
    });
  }, [step]);

  const finish = useCallback((finalAnswers: Answers) => {
    const count = questions.filter((question) => (finalAnswers[question.id]?.length ?? 0) > 0).length;
    if (!count) {
      setBlocked(true);
      return;
    }
    finished.current = true;
    saveResult(finalAnswers);
    clearProgress();
    track("quiz_complete", { answered: count, skipped: questions.length - count, version: 2 });

    const chosen = questions.flatMap((question) =>
      (finalAnswers[question.id] ?? [])
        .map((id) => question.options.find((option) => option.id === id)?.photo)
        .filter((photo): photo is PhotoId => !!photo)
    );
    if (!chosen.length) {
      navigate("/result");
      return;
    }
    setRevealing(chosen);
    timer.current = window.setTimeout(() => navigate("/result"), REVEAL_MS);
    track("identity_reveal_started", { answered: count });
  }, [navigate]);

  const goTo = useCallback((next: number) => {
    if (leaving || revealing) return;
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      setStep(next);
      setLeaving(false);
    }, ADVANCE_MS);
  }, [leaving, revealing]);

  const advance = useCallback((nextAnswers: Answers) => {
    track("quiz_answer", { question: q.id, step: step + 1, answers: nextAnswers[q.id]?.length ?? 0 });
    if (isLast) finish(nextAnswers);
    else goTo(step + 1);
  }, [finish, goTo, isLast, q.id, step]);

  const choose = useCallback((value: string) => {
    if (leaving || revealing) return;
    const current = answers[q.id] ?? [];
    let next: string[];
    if (phone && q.max === 1) {
      next = [value];
    } else if (current.includes(value)) {
      next = current.filter((item) => item !== value);
    } else if (q.max === 1) {
      next = [value];
    } else if (current.length >= q.max) {
      setBlocked(true);
      window.clearTimeout(blockTimer.current);
      blockTimer.current = window.setTimeout(() => setBlocked(false), BLOCKED_MS);
      return;
    } else {
      next = [...current, value];
    }
    const updated = { ...answers, [q.id]: next };
    if (!next.length) delete updated[q.id];
    setAnswers(updated);
    setBlocked(false);
    if (phone && q.max === 1) advance(updated);
  }, [advance, answers, leaving, phone, q, revealing]);

  const proceed = useCallback(() => {
    if (leaving || revealing || !picked.length) return;
    advance(answers);
  }, [advance, answers, leaving, picked.length, revealing]);

  const skip = useCallback(() => {
    if (leaving || revealing) return;
    const next = { ...answers };
    delete next[q.id];
    setAnswers(next);
    track("quiz_skip", { question: q.id, step: step + 1 });
    advance(next);
  }, [advance, answers, leaving, q.id, revealing, step]);

  const back = useCallback(() => {
    if (step > 0) goTo(step - 1);
  }, [goTo, step]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const index = Number(event.key) - 1;
      if (index >= 0 && index < q.options.length) choose(q.options[index].id);
      else if (event.key === "Enter") proceed();
      else if (event.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, choose, proceed, q]);

  const rule = q.max === 1 ? "Choose one scene" : "Choose up to two scenes";
  const corner = "flex min-h-11 items-center text-nav underline-offset-4 hover:underline";

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-canvas text-ink">
      <p className="flex h-[var(--ds-strip-h)] shrink-0 items-center justify-center bg-strip px-6 text-banner font-light text-on-strip max-sm:hidden">
        12 scenes · About 2 minutes · No account needed
      </p>
      <header className="relative flex h-14 shrink-0 items-center justify-between px-4 lg:h-[68px] lg:px-6">
        {step > 0 ? (
          <button type="button" aria-label="Previous scene" onClick={back} className={corner}>Back</button>
        ) : (
          <Link to="/" aria-label="Leave the quiz" className={corner}>Close</Link>
        )}
        <Link to="/" aria-label="archtaste home" className="absolute left-1/2 flex min-h-11 min-w-11 -translate-x-1/2 items-center justify-center">
          <LogoMark className="h-6" />
        </Link>
        <Text variant="small" className="tabular-nums" aria-live="polite">{step + 1} of {questions.length}</Text>
      </header>
      <StepBar total={questions.length} current={step} className="shrink-0 px-4 lg:px-6" />

      <main
        key={q.id}
        className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto px-4 transition-opacity duration-base ease-ds-out lg:px-6", leaving && "opacity-0")}
      >
        <div className="my-auto animate-fade-in py-5">
          <div className="text-center">
            <Text as="h1" variant="headline" balance>{q.prompt}</Text>
            <Text variant="small" tone={blocked ? "ink" : "soft"} className={cn("mt-2", blocked && "font-semibold")} aria-live="polite">
              {blocked
                ? (q.max === 2 ? "Choose up to two. Tap a selected scene to change it." : "Choose a scene to continue.")
                : !phone && q.max === 2 && picked.length
                  ? rule + " · " + picked.length + " of 2"
                  : blocked ? "Choose at least one scene to reveal your identity." : rule}
            </Text>
          </div>

          <div role="group" aria-label={q.prompt} className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4 md:mt-8 md:grid-flow-col md:grid-cols-none md:auto-cols-fr">
            {q.options.map((option) => {
              const selected = picked.includes(option.id);
              const full = !phone && q.max === 2 && picked.length >= 2 && !selected;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => choose(option.id)}
                  className={cn("group min-w-0 text-left outline-none transition-opacity duration-base ease-ds-out", full && "opacity-50")}
                >
                  <ImageFrame className={cn(
                    "aspect-square w-full md:aspect-auto md:h-[min(52svh,32rem)]",
                    "group-focus-visible:ring-1 group-focus-visible:ring-ink group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-canvas",
                    selected && "ring-1 ring-ink ring-offset-2 ring-offset-canvas"
                  )}>
                    <TastePhoto id={option.photo} eager={step === 0} className="size-full" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                    <span aria-hidden className={cn("absolute right-3 top-3 flex size-7 items-center justify-center bg-canvas text-ink transition-opacity duration-base", selected ? "opacity-100" : "opacity-0")}>
                      <Check className="size-4" strokeWidth={1.5} />
                    </span>
                  </ImageFrame>
                  <Text as="span" variant="small" className={cn("mt-3 block underline-offset-4 group-hover:underline", selected && "underline")}>{option.label}</Text>
                </button>
              );
            })}
          </div>
          {blocked && (
            <Text variant="caption" tone="soft" className="mt-4 text-center">
              {answeredCount} of {questions.length} scenes answered. Choose a scene to continue.
            </Text>
          )}
        </div>
      </main>

      {!phone && (
        <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-ink/10 px-4 py-3 lg:px-6">
          <Text variant="small" tone="soft" className="min-w-0 truncate max-md:hidden">
            {answeredCount === 0 ? "Choose the scene that draws you in." : answeredCount + " of " + questions.length + " scenes answered"}
          </Text>
          {picked.length === 0 ? (
            <Button variant="outline" size="lg" className="shrink-0 md:min-w-56" disabled={leaving} onClick={skip}>
              {isLast ? "Skip and reveal my identity" : "Skip this scene"}
            </Button>
          ) : (
            <Button size="lg" className="shrink-0 md:min-w-56" disabled={leaving} onClick={proceed}>
              {isLast ? "Reveal my identity" : "Continue"}
            </Button>
          )}
        </footer>
      )}

      {phone && q.max === 2 && (
        <footer className="shrink-0 border-t border-ink/10 px-4 py-3">
          <Button size="lg" className="w-full" disabled={leaving || !picked.length} onClick={proceed}>
            {isLast ? "Reveal my identity" : "Continue"}
          </Button>
        </footer>
      )}

      {revealing && <RevealInterlude photoIds={revealing} traits={["Reading your instinct", "Finding your spatial identity", "Curating your first matches"]} />}
    </div>
  );
};

export default QuizPage;
