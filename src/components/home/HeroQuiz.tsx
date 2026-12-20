import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Text, cn } from "@/design-system";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { tasteQuestions } from "@/data/taste/quiz";
import { photos, type PhotoId } from "@/data/taste/imagery";
import { answersOf, completeProfile, emptyProfile, loadQuizDraft, saveQuizDraft, withAnswers, withSkipped, type TasteProfile } from "@/lib/taste-profile";
import { track } from "@/lib/analytics";

const ADVANCE_MS = 380;
const FADE_MS = 1100;

// The photograph behind each answer: the mood photographs of "What kind of space are you drawn to?", one for each,
// never two the same within a question.
const backdrop: Record<string, PhotoId> = {
  sea: "rivieraPool",
  mountains: "rockPool",
  countryside: "earthCourtyard",
  city: "gardenLounge",
  minimalist: "aerialPool",
  traditional: "earthCourtyard",
  contemporary: "gardenLounge",
  organic: "rockPool",
  "warm-natural": "gardenLounge",
  rustic: "earthCourtyard",
  "modern-refined": "aerialPool",
  eclectic: "slowAfternoon",
  "quiet-secluded": "desertNight",
  "social-lively": "rivieraPool",
  romantic: "lanternSupper",
  adventurous: "safariTent",
  relaxation: "aerialPool",
  exploration: "safariTent",
  wellness: "rockPool",
  adventure: "desertNight",
  "private-villa": "rivieraPool",
  "boutique-hotel": "slowAfternoon",
  "cabin-chalet": "earthCourtyard",
  "architectural-stay": "desertNight",
  "private-pool": "aerialPool",
  "spa-wellness": "gardenLounge",
  views: "rivieraPool",
  architecture: "desertNight",
};
const backdropOf = (value: string): PhotoId => backdrop[value] ?? "rivieraPool";

/**
 * The home page's opening, after Soho House's: a photograph in a frame under the header, one large serif line over it
 * in white, a few small white buttons. Here the line is the Taste Quiz's question and the pills are its answers (a tap
 * answers and moves on; the photograph behind follows the answer under the finger). Low in the frame, a white field to write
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
  // The photographs on the frame, oldest first: a new one fades in over the one before it, so the picture never dips.
  const layerId = useRef(0);
  const [layers, setLayers] = useState<{ id: PhotoId; n: number }[]>(() => [{ id: backdropOf(tasteQuestions[start.step].choices[0].value), n: 0 }]);
  const timer = useRef<number>();
  const started = useRef(start.step > 0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Warm this and the next question's photographs, so a hover never waits for one to load.
  useEffect(() => {
    [tasteQuestions[step], tasteQuestions[step + 1]].forEach((question) =>
      question?.choices.forEach((c) => {
        const img = new Image();
        img.src = photos[backdropOf(c.value)].src;
      })
    );
  }, [step]);

  const q = tasteQuestions[step];
  const last = step === tasteQuestions.length - 1;
  const lit = picked ? backdropOf(picked) : (hover ?? backdropOf(q.choices[0].value));

  useEffect(() => {
    setLayers((prev) => (prev[prev.length - 1]?.id === lit ? prev : [...prev.slice(-1), { id: lit, n: ++layerId.current }]));
    const t = window.setTimeout(() => setLayers((prev) => prev.slice(-1)), FADE_MS + 100);
    return () => window.clearTimeout(t);
  }, [lit]);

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
        // Soho's frame: a gutter in from the page's edges, from the header down to the foot of the screen.
        !searching && "min-h-[calc(100svh-var(--hero-top))] justify-center overflow-hidden bg-night px-4 py-20 text-center text-on-image max-lg:min-h-[calc(100svh-var(--hero-top)-4rem)]"
      )}
      style={{ marginTop: searching ? "var(--hero-line-mt)" : 0 }}
    >
      {!searching && (
        <>
          {/* The photograph under the finger fades in over the last one, slowly, with the smallest settling of its scale. */}
          {layers.map((l, i) => (
            <TastePhoto key={l.n} id={l.id} eager className={cn("absolute inset-0 -z-20", i > 0 && layers.length > 1 && "hero-photo-in")} />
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
                    onMouseEnter={() => setHover(backdropOf(c.value))}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(backdropOf(c.value))}
                    onBlur={() => setHover(null)}
                    className={cn(
                      "group inline-flex h-10 cursor-pointer items-center gap-2 bg-[#f0eeeb] pl-6 pr-4 text-small font-bold text-[#121212] outline-none transition-[background-color,color,opacity,transform] duration-fast hover:bg-[#121212] hover:text-white active:scale-[0.98] focus-visible:bg-[#121212] focus-visible:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night",
                      picked && !on && "opacity-50"
                    )}
                  >
                    {c.label}
                    <ArrowRight aria-hidden className="size-4 opacity-50 transition-[opacity,transform] duration-fast group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100" strokeWidth={1.5} />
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

      {/* The field sits low in the frame, like a chat composer, and returns to the flow once it is used. */}
      <div className={cn("max-w-xl", searching ? "w-full" : "absolute inset-x-4 bottom-6 mx-auto max-sm:bottom-20 md:bottom-8")}>{children}</div>
    </section>
  );
};

export default HeroQuiz;
