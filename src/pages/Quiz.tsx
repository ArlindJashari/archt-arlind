import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, ChevronLeft, X } from "lucide-react";
import { ImageFrame, Button, Caption, Chip, Eyebrow, Logo, StepBar, Text, cn } from "@/design-system";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { RevealInterlude } from "@/components/taste/RevealInterlude";
import { tasteQuestions, choiceFor, dimensionOrder } from "@/data/taste/quiz";
import { photos, type PhotoId } from "@/data/taste/imagery";
import {
  answersOf,
  chosenLabels,
  completeProfile,
  emptyProfile,
  loadQuizDraft,
  loadTasteProfile,
  saveQuizDraft,
  toggleChoice,
  withAnswers,
  withSkipped,
  type TasteProfile,
} from "@/lib/taste-profile";
import { track } from "@/lib/analytics";

const ADVANCE_MS = 420;
const REVEAL_MS = 2600;
const BLOCKED_MS = 2200;

/** Photo cards stand on one line at different heights: the row has a rhythm instead of a grid's sameness. */
const rhythm = [0.86, 1, 0.92, 0.98, 0.88];

/**
 * /quiz/play: the Taste Quiz, one question at a time. Answers are kept as the guest goes (a reload, Back or a
 * later edit from the results finds them as they were). `?step=3&edit=1` opens a finished profile at a question
 * to change it: Save there returns straight to the results with the rest of the profile as it was.
 */
const QuizPage = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editing = params.has("edit");

  // An unfinished quiz carries on where it was left (same answers, same question). A finished profile is
  // opened only to change it (from the results); otherwise a new quiz starts empty, and the finished profile
  // stays as it is until the new one is finished.
  const [start] = useState(() => {
    const draft = loadQuizDraft();
    const resume = draft && draft.editing === editing ? draft : null;
    const asked = Number(params.get("step"));
    const step = Number.isInteger(asked) && asked >= 1 && asked <= tasteQuestions.length ? asked - 1 : (resume?.step ?? 0);
    const profile = resume?.profile ?? (editing ? (loadTasteProfile() ?? emptyProfile()) : emptyProfile());
    return { profile, step, resumed: !!resume };
  });
  const [profile, setProfile] = useState<TasteProfile>(start.profile);
  const [step, setStep] = useState(start.step);
  const [leaving, setLeaving] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [revealing, setRevealing] = useState<PhotoId[] | null>(null);
  const timer = useRef<number>();
  const blockTimer = useRef<number>();
  // Once finished, the draft is gone for good: a last state update must not write it back.
  const finished = useRef(false);

  const q = tasteQuestions[step];
  const picked = answersOf(profile, q.dimension);
  const isLast = step === tasteQuestions.length - 1;
  const focus = hovered ?? picked[picked.length - 1] ?? null;
  const soFar = chosenLabels(profile);

  useEffect(() => {
    track("quiz_start", { resumed: start.resumed, editing });
    return () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(blockTimer.current);
    };
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Every change is kept at once, so nothing is lost on a reload or a step back.
  useEffect(() => {
    if (!finished.current) saveQuizDraft({ profile, step, editing });
  }, [profile, step, editing]);
  useEffect(() => setBlocked(false), [step]);

  // Warm the next screen's images so the transition never shows empty frames.
  useEffect(() => {
    tasteQuestions[step + 1]?.choices.forEach((c) => {
      const img = new Image();
      img.src = photos[c.photo].src;
    });
  }, [step]);

  const finish = useCallback(
    (final: TasteProfile) => {
      finished.current = true;
      const done = completeProfile(final);
      track("quiz_complete", { answered: dimensionOrder.filter((d) => answersOf(done, d).length).length, skipped: done.skipped.length, editing });
      // A moment with their own choices before the results; straight there when there is nothing to show.
      const chosen = dimensionOrder.flatMap((d) => answersOf(done, d).map((v) => choiceFor(d, v)?.photo).filter((p): p is PhotoId => !!p));
      if (editing || !chosen.length) {
        navigate("/result");
        return;
      }
      setRevealing(chosen);
      timer.current = window.setTimeout(() => navigate("/result"), REVEAL_MS);
    },
    [editing, navigate]
  );

  const goTo = useCallback(
    (next: number) => {
      if (leaving || revealing) return;
      setLeaving(true);
      timer.current = window.setTimeout(() => {
        setStep(next);
        setHovered(null);
        setLeaving(false);
      }, ADVANCE_MS);
    },
    [leaving, revealing]
  );

  const choose = useCallback(
    (value: string) => {
      if (leaving || revealing) return;
      const { next, blocked: refused } = toggleChoice(picked, value, q.max);
      if (refused) {
        // Two are already chosen: say so, rather than silently swapping one out.
        setBlocked(true);
        window.clearTimeout(blockTimer.current);
        blockTimer.current = window.setTimeout(() => setBlocked(false), BLOCKED_MS);
        return;
      }
      setBlocked(false);
      setProfile((p) => withAnswers(p, q.dimension, next));
    },
    [leaving, picked, q, revealing]
  );

  const advance = useCallback(
    (from: TasteProfile) => {
      track("quiz_answer", { question: q.dimension, step: step + 1, answers: answersOf(from, q.dimension).length });
      // Changing one answer from the results: done once that answer is saved.
      if (isLast || editing) finish(from);
      else goTo(step + 1);
    },
    [editing, finish, goTo, isLast, q.dimension, step]
  );

  const proceed = useCallback(() => {
    if (leaving || revealing || !picked.length) return;
    advance(profile);
  }, [advance, leaving, picked.length, profile, revealing]);

  const skip = useCallback(() => {
    if (leaving || revealing) return;
    const next = withSkipped(profile, q.dimension);
    setProfile(next);
    track("quiz_skip", { question: q.dimension, step: step + 1 });
    advance(next);
  }, [advance, leaving, profile, q.dimension, revealing, step]);

  const back = useCallback(() => {
    if (step > 0 && !editing) goTo(step - 1);
  }, [editing, goTo, step]);

  // Number keys choose, Enter continues, left arrow goes back.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= q.choices.length) choose(q.choices[n - 1].value);
      else if (e.key === "Enter") proceed();
      else if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, choose, proceed, q]);

  const rule = q.max === 1 ? "Choose one" : "Choose up to 2";

  return (
    <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-canvas text-ink">
      {/* The page takes on the colour of the photo you're looking at. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {q.choices.map((c) => (
          <TastePhoto
            key={c.value}
            id={c.photo}
            className={cn("absolute inset-0 scale-125 blur-3xl transition-opacity duration-slow ease-ds-out", focus === c.value ? "opacity-25" : "opacity-0")}
          />
        ))}
      </div>

      <header className="relative mx-auto w-full max-w-6xl px-gutter pt-4">
        <div className="flex h-10 items-center justify-between">
          {/* Changing one answer, the way out is back to the results as they were. */}
          {step > 0 && !editing ? (
            <Button variant="ghost" size="icon" shape="pill" aria-label="Previous question" onClick={back}>
              <ChevronLeft className="size-5" />
            </Button>
          ) : (
            <Button asChild variant="ghost" size="icon" shape="pill" aria-label={editing ? "Back to your profile" : "Leave the quiz"}>
              <Link to={editing ? "/result" : "/quiz"}>
                <X className="size-5" />
              </Link>
            </Button>
          )}
          <Link to="/" aria-label="archtaste home">
            <Logo />
          </Link>
          <Text variant="small" tone="soft" className="w-12 text-right tabular-nums" aria-live="polite">
            {String(step + 1).padStart(2, "0")}/{tasteQuestions.length}
          </Text>
        </div>
        <StepBar total={tasteQuestions.length} current={step} className="mt-3" />
      </header>

      <main
        key={q.dimension}
        className={cn(
          "relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col pb-3 pt-5 transition-[opacity,transform] duration-base ease-ds-out max-md:overflow-y-auto md:pt-8",
          leaving ? "-translate-y-2 opacity-0" : ""
        )}
      >
        <div className="px-gutter md:text-center">
          <Eyebrow className="mb-2">{q.name}</Eyebrow>
          <h1>
            <Text variant="display" tone="ink" as="span" balance className="block">
              {q.prompt.split(" ").map((w, i) => (
                <span key={i} className="inline-block animate-ds-rise" style={{ animationDelay: `${i * 70}ms` }}>
                  {w}&nbsp;
                </span>
              ))}
            </Text>
          </h1>
          {/* How many may be chosen, always in view; it says so plainly when a third is tried. */}
          <Text variant="small" tone={blocked ? "ink" : "soft"} className={cn("mt-2", blocked && "font-semibold")} aria-live="polite">
            {blocked ? "Up to 2. Tap a chosen photo to remove it first." : `${rule}${q.max === 2 && picked.length ? ` · ${picked.length} of 2` : ""}`}
          </Text>
        </div>

        <div className="my-auto flex min-h-0 items-center py-4">
          {/* Phones: all four in a 2 × 2 grid, so every choice (and both picks) is in view at once. */}
          <div
            role="group"
            aria-label={`${q.prompt} ${rule}.`}
            className="grid w-full grid-cols-2 gap-x-3 gap-y-4 px-gutter md:flex md:h-[min(50svh,29rem)] md:items-end md:justify-center md:gap-6"
          >
            {q.choices.map((c, i) => {
              const selected = picked.includes(c.value);
              const full = q.max === 2 && picked.length >= 2 && !selected;
              const dimmed = !selected && (leaving || full || (hovered !== null && hovered !== c.value));
              return (
                <button
                  key={c.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => choose(c.value)}
                  onMouseEnter={() => setHovered(c.value)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(c.value)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    "group min-w-0 text-left outline-none md:h-full md:max-w-60 md:flex-1",
                    "transition-[opacity,transform] duration-base ease-ds-out",
                    selected ? "md:-translate-y-3" : "md:hover:-translate-y-2 md:focus-visible:-translate-y-2",
                    dimmed && "opacity-50"
                  )}
                >
                  {/* The entrance animation lives on this wrapper so it can't override the button's hover, lift and dim. */}
                  <span className="flex animate-ds-rise flex-col justify-end md:h-full" style={{ animationDelay: `${150 + i * 90}ms` }}>
                    <ImageFrame
                      className={cn(
                        "aspect-square w-full transition-shadow duration-base ease-ds-out md:aspect-auto md:h-[var(--card-h)]",
                        "group-focus-visible:ring-2 group-focus-visible:ring-ink group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-canvas",
                        selected && "ring-2 ring-ink ring-offset-4 ring-offset-canvas"
                      )}
                      style={{ ["--card-h" as string]: `calc((100% - 3.75rem) * ${rhythm[i % rhythm.length]})` }}
                    >
                      <TastePhoto id={c.photo} eager={step === 0} className="size-full" imgClassName="transition-transform duration-slow ease-ds-out group-hover:scale-105" />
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
                    <span className="mt-2 flex items-start gap-2 text-small font-semibold leading-snug md:mt-3 md:h-[2.75rem]">
                      <span className="hidden text-ink-subtle tabular-nums md:inline">{i + 1}</span>
                      <span>{c.label}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <footer className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-gutter pb-2 md:flex-row md:items-center md:justify-between">
          {/* (phones: the grid already shows what is chosen, and the room is short) */}
          <div className="hidden min-h-9 flex-wrap items-center gap-2 md:flex">
            {soFar.length === 0 ? (
              <Caption>Pick what draws you. Your taste appears here as you go.</Caption>
            ) : (
              <>
                <Eyebrow className="mr-1">Your taste so far</Eyebrow>
                {soFar.map((label) => (
                  <Chip key={label} variant="soft" className="animate-ds-rise">
                    {label}
                  </Chip>
                ))}
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {step > 0 && !editing && (
              <Button variant="ghost" size="lg" className="hidden md:inline-flex" onClick={back}>
                Back
              </Button>
            )}
            {/* Unsure? Skip leaves this one empty; once something is chosen, Continue takes over. */}
            {picked.length === 0 ? (
              <Button variant="outline" size="lg" className="w-full md:w-auto md:min-w-56" disabled={leaving} onClick={skip}>
                {editing ? "Save without an answer" : isLast ? "Skip and see my profile" : "Skip this question"}
              </Button>
            ) : (
              <Button size="lg" className="w-full md:w-auto md:min-w-56" disabled={leaving} onClick={proceed}>
                {editing ? "Save" : isLast ? "See my taste profile" : "Continue"}
              </Button>
            )}
          </div>
        </footer>
      </main>

      {revealing && <RevealInterlude photoIds={revealing} traits={soFar.slice(0, 3)} />}
    </div>
  );
};

export default QuizPage;
