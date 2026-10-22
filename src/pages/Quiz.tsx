import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ChevronLeft, X } from "lucide-react";
import { ImageFrame, Button, Caption, Chip, Eyebrow, Logo, StepBar, Text, cn } from "@/design-system";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { RevealInterlude } from "@/components/taste/RevealInterlude";
import { questions } from "@/data/taste/questions";
import { photos } from "@/data/taste/imagery";
import { traitLabels, type TraitKey } from "@/data/taste/traits";
import { buildVector, type Answers } from "@/lib/taste-engine";
import { clearProgress, loadProgress, saveProgress, saveResult } from "@/lib/taste-store";
import { track } from "@/lib/analytics";

const ADVANCE_MS = 620;
const REVEAL_MS = 2900;

/** Photo cards stand on one line at different heights: the row has a rhythm instead of a grid's sameness. */
const rhythm = [0.86, 1, 0.92, 0.98, 0.88];

/** The strongest traits so far, one per dimension so the list reads as a taste, not a repeat. */
const topTraits = (answers: Answers, limit: number): TraitKey[] => {
  const entries = (Object.entries(buildVector(answers)) as [TraitKey, number][]).sort((a, b) => b[1] - a[1]);
  const seen = new Set<string>();
  const out: TraitKey[] = [];
  for (const [trait] of entries) {
    const dim = trait.split(":")[0];
    if (seen.has(dim)) continue;
    seen.add(dim);
    out.push(trait);
    if (out.length === limit) break;
  }
  return out;
};

const QuizPage = () => {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Answers>(() => loadProgress()?.answers ?? {});
  const [step, setStep] = useState(() => {
    const saved = loadProgress()?.step ?? 0;
    return Math.min(Math.max(saved, 0), questions.length - 1);
  });
  const [leaving, setLeaving] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [revealing, setRevealing] = useState<Answers | null>(null);
  const timer = useRef<number>();

  const q = questions[step];
  const picked = answers[q.id] ?? [];
  const isLast = step === questions.length - 1;
  const focus = hovered ?? picked[picked.length - 1] ?? null;
  const soFar = useMemo(() => topTraits(answers, 4), [answers]);

  useEffect(() => {
    track("quiz_start", { resumed: Object.keys(loadProgress()?.answers ?? {}).length > 0 });
    return () => window.clearTimeout(timer.current);
  }, []);

  useEffect(() => saveProgress(answers, step), [answers, step]);

  // Warm the next screen's images so the transition never shows empty frames.
  useEffect(() => {
    questions[step + 1]?.options.forEach((o) => {
      const img = new Image();
      img.src = photos[o.photo].src;
    });
  }, [step]);

  const finish = useCallback(
    (final: Answers) => {
      saveResult(final);
      clearProgress();
      track("quiz_complete", { questions: questions.length });
      setRevealing(final);
      timer.current = window.setTimeout(() => navigate("/result"), REVEAL_MS);
    },
    [navigate]
  );

  const goTo = useCallback((next: number) => {
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      setStep(next);
      setHovered(null);
      setLeaving(false);
    }, ADVANCE_MS);
  }, []);

  const choose = useCallback(
    (optionId: string) => {
      if (leaving || revealing) return;
      if (q.max === 1) {
        const next = { ...answers, [q.id]: [optionId] };
        setAnswers(next);
        track("quiz_answer", { question: q.id, step: step + 1 });
        if (isLast) {
          setLeaving(true);
          timer.current = window.setTimeout(() => finish(next), ADVANCE_MS);
        } else goTo(step + 1);
        return;
      }
      const current = answers[q.id] ?? [];
      const next = current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId].slice(-q.max);
      setAnswers({ ...answers, [q.id]: next });
    },
    [answers, finish, goTo, isLast, leaving, q, revealing, step]
  );

  const advanceMulti = () => {
    track("quiz_answer", { question: q.id, step: step + 1 });
    if (isLast) {
      setLeaving(true);
      timer.current = window.setTimeout(() => finish(answers), ADVANCE_MS);
    } else goTo(step + 1);
  };

  // Number keys choose, left arrow goes back.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) choose(q.options[n - 1].id);
      if (e.key === "ArrowLeft" && step > 0 && !leaving && !revealing) goTo(step - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, goTo, leaving, q, revealing, step]);

  const revealTraits = revealing ? topTraits(revealing, 3).map((t) => traitLabels[t]) : [];
  const revealPhotos = revealing ? questions.flatMap((qq) => (revealing[qq.id] ?? []).map((id) => qq.options.find((o) => o.id === id)?.photo).filter((p): p is NonNullable<typeof p> => Boolean(p))) : [];

  return (
    <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-canvas text-ink">
      {/* The page takes on the colour of the photo you're looking at. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {q.options.map((o) => (
          <TastePhoto
            key={o.id}
            id={o.photo}
            className={cn("absolute inset-0 scale-125 blur-3xl transition-opacity duration-slow ease-ds-out", focus === o.id ? "opacity-25" : "opacity-0")}
          />
        ))}
      </div>

      <header className="relative mx-auto w-full max-w-6xl px-gutter pt-4">
        <div className="flex h-10 items-center justify-between">
          {step > 0 ? (
            <Button variant="ghost" size="icon" shape="pill" aria-label="Previous question" onClick={() => !leaving && !revealing && goTo(step - 1)}>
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
          <Text variant="small" tone="soft" className="w-12 text-right tabular-nums" aria-live="polite">
            {String(step + 1).padStart(2, "0")}/{questions.length}
          </Text>
        </div>
        <StepBar total={questions.length} current={step} className="mt-3" />
      </header>

      <main
        key={q.id}
        className={cn(
          "relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col pb-3 pt-5 transition-[opacity,transform] duration-base ease-ds-out md:pt-8",
          leaving ? "-translate-y-2 opacity-0" : ""
        )}
      >
        <h1 className="px-gutter md:text-center">
          <Text variant="display" tone="ink" as="span" balance className="block">
            {q.prompt.split(" ").map((w, i) => (
              <span key={i} className="inline-block animate-ds-rise" style={{ animationDelay: `${i * 70}ms` }}>
                {w}&nbsp;
              </span>
            ))}
          </Text>
        </h1>

        <div className="my-auto flex min-h-0 items-center py-4">
          <div
            role="group"
            aria-label={q.prompt}
            className="no-scrollbar flex h-[min(54svh,31rem)] w-full snap-x snap-mandatory scroll-px-gutter items-end gap-3 overflow-x-auto px-gutter md:justify-center md:gap-6 md:overflow-visible"
          >
            {q.options.map((o, i) => {
              const selected = picked.includes(o.id);
              const dimmed = !selected && (leaving || (hovered !== null && hovered !== o.id));
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => choose(o.id)}
                  onMouseEnter={() => setHovered(o.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(o.id)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    "group h-full w-[62vw] max-w-64 shrink-0 snap-center text-left outline-none md:w-auto md:max-w-60 md:flex-1",
                    "transition-[opacity,transform] duration-base ease-ds-out",
                    selected ? "-translate-y-3" : "hover:-translate-y-2 focus-visible:-translate-y-2",
                    dimmed && "opacity-50"
                  )}
                >
                  {/* The entrance animation lives on this wrapper so it can't override the button's hover, lift and dim. */}
                  <span className="flex h-full animate-ds-rise flex-col justify-end" style={{ animationDelay: `${150 + i * 90}ms` }}>
                    <ImageFrame
                      className={cn(
                        "w-full transition-shadow duration-base ease-ds-out",
                        "group-focus-visible:ring-2 group-focus-visible:ring-ink group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-canvas",
                        selected && "ring-2 ring-ink ring-offset-4 ring-offset-canvas"
                      )}
                      style={{ height: `calc((100% - 3.75rem) * ${rhythm[i % rhythm.length]})` }}
                    >
                      <TastePhoto id={o.photo} eager={step === 0} className="size-full" imgClassName="transition-transform duration-slow ease-ds-out group-hover:scale-105" />
                      <span
                        aria-hidden
                        className={cn(
                          "absolute inset-x-0 bottom-3 mx-auto flex size-8 items-center justify-center rounded-full bg-canvas text-ink transition-[opacity,transform] duration-base ease-ds-out",
                          selected ? "scale-100 opacity-100" : "scale-75 opacity-0"
                        )}
                      >
                        <Check className="size-4" strokeWidth={2.5} />
                      </span>
                    </ImageFrame>
                    <span className="mt-3 flex h-[2.75rem] items-start gap-2 text-small font-semibold leading-snug">
                      <span className="hidden text-ink-subtle tabular-nums md:inline">{i + 1}</span>
                      <span>{o.label}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <footer className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-gutter pb-2 md:flex-row md:items-center md:justify-between">
          <div className="flex min-h-9 flex-wrap items-center gap-2">
            {soFar.length === 0 ? (
              <Caption>Pick what draws you. Your taste appears here as you go.</Caption>
            ) : (
              <>
                <Eyebrow className="mr-1">Your taste so far</Eyebrow>
                {soFar.map((t) => (
                  <Chip key={t} variant="soft" className="animate-ds-rise">
                    {traitLabels[t]}
                  </Chip>
                ))}
              </>
            )}
          </div>
          {q.max === 2 ? (
            <Button size="lg" className="w-full md:w-auto md:min-w-56" disabled={picked.length === 0 || leaving} onClick={advanceMulti}>
              {isLast ? "Reveal my taste" : "Continue"}
            </Button>
          ) : (
            <Caption className="hidden md:block">Click a photo, or press 1 to {q.options.length}.</Caption>
          )}
        </footer>
      </main>

      {revealing && <RevealInterlude photoIds={revealPhotos} traits={revealTraits} />}
    </div>
  );
};

export default QuizPage;
