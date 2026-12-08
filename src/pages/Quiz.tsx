import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import { ImageFrame, Button, LogoMark, StepBar, Text, cn, usePhone } from "@/design-system";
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

/**
 * /quiz/play: the Taste Quiz, one question at a time. On phones a tap is the answer and moves straight on. Answers are kept as the guest goes (a reload, Back or a
 * later edit from the results finds them as they were). `?step=3&edit=1` opens a finished profile at a question
 * to change it: Save there returns straight to the results with the rest of the profile as it was.
 */
const QuizPage = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editing = params.has("edit");
  const phone = usePhone();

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
  const [blocked, setBlocked] = useState(false);
  const [revealing, setRevealing] = useState<PhotoId[] | null>(null);
  const timer = useRef<number>();
  const blockTimer = useRef<number>();
  // Once finished, the draft is gone for good: a last state update must not write it back.
  const finished = useRef(false);

  const q = tasteQuestions[step];
  const picked = answersOf(profile, q.dimension);
  const isLast = step === tasteQuestions.length - 1;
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
        setLeaving(false);
      }, ADVANCE_MS);
    },
    [leaving, revealing]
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

  const choose = useCallback(
    (value: string) => {
      if (leaving || revealing) return;
      // Phones: one tap answers the question and opens the next.
      if (phone) {
        const answered = withAnswers(profile, q.dimension, [value]);
        setProfile(answered);
        advance(answered);
        return;
      }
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
    [advance, leaving, phone, picked, profile, q, revealing]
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

  const rule = phone || q.max === 1 ? "Choose one" : "Choose up to 2";

  const corner = "flex min-h-11 items-center text-nav underline-offset-4 hover:underline";

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-canvas text-ink">
      <p className="flex h-[var(--ds-strip-h)] shrink-0 items-center justify-center bg-strip px-6 text-banner font-light text-on-strip max-sm:hidden">
        Seven questions · Under a minute · No account needed
      </p>
      <header className="relative flex h-14 shrink-0 items-center justify-between px-4 lg:h-[68px] lg:px-6">
        {/* Changing one answer, the way out is back to the results as they were. */}
        {step > 0 && !editing ? (
          <button type="button" aria-label="Previous question" onClick={back} className={corner}>
            Back
          </button>
        ) : (
          <Link to={editing ? "/result" : "/"} aria-label={editing ? "Back to your profile" : "Leave the quiz"} className={corner}>
            Close
          </Link>
        )}
        <Link to="/" aria-label="archtaste home" className="absolute left-1/2 flex min-h-11 min-w-11 -translate-x-1/2 items-center justify-center">
          <LogoMark className="h-6" />
        </Link>
        <Text variant="small" className="tabular-nums" aria-live="polite">
          {step + 1} of {tasteQuestions.length}
        </Text>
      </header>
      <StepBar total={tasteQuestions.length} current={step} className="shrink-0 px-4 lg:px-6" />

      <main
        key={q.dimension}
        className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto px-4 transition-opacity duration-base ease-ds-out lg:px-6", leaving && "opacity-0")}
      >
        <div className="my-auto animate-fade-in py-5">
          <div className="text-center">
            <Text as="h1" variant="headline" balance>
              {q.prompt}
            </Text>
            {/* How many may be chosen, always in view; it says so plainly when a third is tried. */}
            <Text variant="small" tone={blocked ? "ink" : "soft"} className={cn("mt-2", blocked && "font-semibold")} aria-live="polite">
              {blocked ? "Up to 2. Tap a chosen photo to remove it first." : `${rule}${!phone && q.max === 2 && picked.length ? ` · ${picked.length} of 2` : ""}`}
            </Text>
          </div>

          {/* Phones: all four in a 2 × 2 grid, so every choice (and both picks) is in view at once. */}
          <div role="group" aria-label={`${q.prompt} ${rule}.`} className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4 md:mt-8 md:grid-flow-col md:grid-cols-none md:auto-cols-fr">
            {q.choices.map((c) => {
              const selected = picked.includes(c.value);
              const full = !phone && q.max === 2 && picked.length >= 2 && !selected;
              return (
                <button
                  key={c.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => choose(c.value)}
                  className={cn("group min-w-0 text-left outline-none transition-opacity duration-base ease-ds-out", full && "opacity-50")}
                >
                  <ImageFrame
                    className={cn(
                      "aspect-square w-full md:aspect-auto md:h-[min(52svh,32rem)]",
                      "group-focus-visible:ring-1 group-focus-visible:ring-ink group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-canvas",
                      selected && "ring-1 ring-ink ring-offset-2 ring-offset-canvas"
                    )}
                  >
                    <TastePhoto id={c.photo} eager={step === 0} className="size-full" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                    <span aria-hidden className={cn("absolute right-3 top-3 flex size-7 items-center justify-center bg-canvas text-ink transition-opacity duration-base", selected ? "opacity-100" : "opacity-0")}>
                      <Check className="size-4" strokeWidth={1.5} />
                    </span>
                  </ImageFrame>
                  <Text as="span" variant="small" className={cn("mt-3 block underline-offset-4 group-hover:underline", selected && "underline")}>
                    {c.label}
                  </Text>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* Phones have no foot: choosing is what moves on. */}
      {!phone && (
        <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-ink/10 px-4 py-3 lg:px-6">
          <Text variant="small" tone="soft" className="min-w-0 truncate max-md:hidden">
            {soFar.length === 0 ? "Pick what draws you. Your taste appears here as you go." : `Your taste so far: ${soFar.join(" · ")}`}
          </Text>
          {/* Unsure? Skip leaves this one empty; once something is chosen, Continue takes over. */}
          {picked.length === 0 ? (
            <Button variant="outline" size="lg" className="shrink-0 md:min-w-56" disabled={leaving} onClick={skip}>
              {editing ? "Save without an answer" : isLast ? "Skip and see my profile" : "Skip this question"}
            </Button>
          ) : (
            <Button size="lg" className="shrink-0 md:min-w-56" disabled={leaving} onClick={proceed}>
              {editing ? "Save" : isLast ? "See my taste profile" : "Continue"}
            </Button>
          )}
        </footer>
      )}

      {revealing && <RevealInterlude photoIds={revealing} traits={soFar.slice(0, 3)} />}
    </div>
  );
};

export default QuizPage;
