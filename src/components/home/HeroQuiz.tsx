import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Text, cn } from "@/design-system";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { tasteQuestions } from "@/data/taste/quiz";
import { photos, type PhotoId } from "@/data/taste/imagery";
import { answersOf, completeProfile, emptyProfile, loadQuizDraft, saveQuizDraft, withAnswers, withSkipped, type TasteProfile } from "@/lib/taste-profile";
import { track } from "@/lib/analytics";

const ADVANCE_MS = 380;

/**
 * The home page's opening, after Soho House's: a photograph in a frame under the header, one large serif line over it
 * in white, a few small white pills. Here the line is the Taste Quiz's question and the pills are its answers (a tap
 * answers and moves on; the photograph behind follows the answer under the finger). Under them, a white field to write
 * it instead (the `children`). It keeps the same draft as /quiz/play. Once the field is used (`searching`) the frame
 * gives way to the results, and the field stays where it is, so it keeps its focus.
 */
const HeroQuiz = ({ searching, children }: { searching: boolean; children: ReactNode }) => {
  const navigate = useNavigate();
  const [start] = useState(() => {
    const draft = loadQuizDraft();
    const resume = draft && !draft.editing ? draft : null;
    return { profile: resume?.profile ?? emptyProfile(), step: resume?.step ?? 0 };
  });
  const [profile, setProfile] = useState<TasteProfile>(start.profile);
  const [step, setStep] = useState(start.step);
  const [picked, setPicked] = useState<string | null>(null);
  const [hover, setHover] = useState<PhotoId | null>(null);
  const timer = useRef<number>();
  const started = useRef(start.step > 0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Warm the next question's photographs so the change never shows empty frames.
  useEffect(() => {
    tasteQuestions[step + 1]?.choices.forEach((c) => {
      const img = new Image();
      img.src = photos[c.photo].src;
    });
  }, [step]);

  const q = tasteQuestions[step];
  const last = step === tasteQuestions.length - 1;
  const lit = picked ? q.choices.find((c) => c.value === picked)!.photo : (hover ?? q.choices[0].photo);

  const go = (next: TasteProfile) => {
    track("quiz_answer", { question: q.dimension, step: step + 1, answers: answersOf(next, q.dimension).length, from: "hero" });
    if (last) {
      const done = completeProfile(next);
      track("quiz_complete", { answered: tasteQuestions.length - done.skipped.length, skipped: done.skipped.length, editing: false, from: "hero" });
      navigate("/result");
      return;
    }
    setProfile(next);
    setStep(step + 1);
    setPicked(null);
    setHover(null);
    saveQuizDraft({ profile: next, step: step + 1, editing: false });
  };

  const choose = (value: string) => {
    if (picked) return;
    if (!started.current) {
      started.current = true;
      track("quiz_start", { resumed: false, editing: false, from: "hero" });
    }
    setPicked(value);
    timer.current = window.setTimeout(() => go(withAnswers(profile, q.dimension, [value])), ADVANCE_MS);
  };

  const skip = () => {
    if (picked) return;
    track("quiz_skip", { question: q.dimension, step: step + 1, from: "hero" });
    go(withSkipped(profile, q.dimension));
  };

  const back = () => {
    if (picked || step === 0) return;
    setStep(step - 1);
    saveQuizDraft({ profile, step: step - 1, editing: false });
  };

  const corner = "flex min-h-11 items-center text-small text-on-image/90 underline-offset-4 hover:text-on-image hover:underline";

  return (
    <section
      aria-label="Taste quiz"
      className={cn(
        "relative isolate flex flex-col items-center",
        // Soho's frame: inset from the page's edges, the photograph running to its own.
        !searching && "-mx-[calc(var(--hero-edge)-12px)] min-h-[calc(100svh-var(--hero-top)-12px)] justify-center overflow-hidden bg-night px-4 py-20 text-center text-on-image max-lg:min-h-[calc(100svh-var(--hero-top)-5rem)]"
      )}
      style={{ marginTop: searching ? "var(--hero-line-mt)" : 12 }}
    >
      {!searching && (
        <>
          {/* Every answer's photograph is laid under the frame; the one under the finger is the one shown. */}
          {q.choices.map((c) => (
            <TastePhoto
              key={`${q.dimension}-${c.value}`}
              id={c.photo}
              eager={step === 0}
              className={cn("absolute inset-0 -z-20 transition-opacity duration-slow ease-ds-out", lit === c.photo ? "opacity-100" : "opacity-0")}
            />
          ))}
          <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-night/35 via-night/25 to-night/55" />

          <div className="absolute inset-x-4 top-2 flex items-center justify-between md:inset-x-6">
            <Text variant="small" tone="inherit" className="tabular-nums text-on-image/90" aria-live="polite">
              {step + 1} / {tasteQuestions.length}
            </Text>
            <div className="flex items-center gap-5">
              {step > 0 && (
                <button type="button" onClick={back} className={corner}>
                  Back
                </button>
              )}
              <button type="button" onClick={skip} className={corner}>
                Skip
              </button>
            </div>
          </div>

          <div key={q.dimension} className="flex w-full animate-fade-in flex-col items-center">
            <Text as="h2" variant="display" tone="inherit" balance className="max-w-3xl">
              {q.prompt}
            </Text>
            <div role="group" aria-label={q.prompt} className="mt-8 flex max-w-3xl flex-wrap justify-center gap-3">
              {q.choices.map((c) => {
                const on = picked === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(c.value)}
                    onMouseEnter={() => setHover(c.photo)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(c.photo)}
                    onBlur={() => setHover(null)}
                    className={cn(
                      "h-11 rounded-pill bg-canvas/95 px-6 text-small font-semibold text-black outline-none transition-[background-color,opacity] duration-fast hover:bg-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night",
                      picked && !on && "opacity-50"
                    )}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div role="progressbar" aria-valuemin={1} aria-valuemax={tasteQuestions.length} aria-valuenow={step + 1} className="mt-10 flex items-center gap-1.5">
            {tasteQuestions.map((_, i) => (
              <span key={i} className={cn("h-px w-6 transition-colors duration-slow", i <= step ? "bg-on-image" : "bg-on-image/40")} />
            ))}
          </div>
        </>
      )}

      <div className={cn("w-full max-w-xl", !searching && "mt-8")}>{children}</div>
    </section>
  );
};

export default HeroQuiz;
