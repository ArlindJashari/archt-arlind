import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { Text, cn } from "@/design-system";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { tasteQuestions } from "@/data/taste/quiz";
import { photos, type PhotoId } from "@/data/taste/imagery";
import { answersOf, completeProfile, emptyProfile, loadQuizDraft, saveQuizDraft, withAnswers, type TasteProfile } from "@/lib/taste-profile";
import { track } from "@/lib/analytics";

const ADVANCE_MS = 380;
const FADE_MS = 1100;
const CYCLE_MS = 3200;
const SWIPE_PX = 36;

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
  const [params] = useSearchParams();
  const [start] = useState(() => {
    const draft = loadQuizDraft();
    const resume = draft && !draft.editing ? draft : null;
    const asked = Number(params.get("step"));
    const step = Number.isInteger(asked) && asked >= 1 && asked <= tasteQuestions.length ? asked - 1 : (resume?.step ?? 0);
    return { profile: resume?.profile ?? emptyProfile(), step };
  });
  const [profile, setProfile] = useState<TasteProfile>(start.profile);
  const [step, setStep] = useState(start.step);
  const [picked, setPicked] = useState<string | null>(null);
  // Choices sit in a center-snapping horizontal rail with a tiny swatch of each vibe; the rail glides through
  // each vibe automatically until interacted with, and scrolling the rail, clicking a side tab, or swiping the
  // hero photo crossfades the full-bleed backdrop live. Selecting the centered choice locks it in.
  const [previewIdx, setPreviewIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(() =>
    typeof window !== "undefined" ? !window.matchMedia("(prefers-reduced-motion: reduce)").matches : true
  );
  const [railHovered, setRailHovered] = useState(false);
  const [inputHovered, setInputHovered] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const choiceRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollRaf = useRef<number>();
  const skipScrollUntil = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const lastComposerTop = useRef<number | null>(null);
  const prevSearching = useRef(searching);
  // Keep a brief fading ghost of the hero frame when entering search so the backdrop dissolves instead of vanishing.
  const [dissolving, setDissolving] = useState(false);
  // The photographs on the frame, oldest first: a new one fades in over the one before it, so the picture never dips.
  const layerId = useRef(0);
  const [layers, setLayers] = useState<{ id: PhotoId; n: number }[]>(() => [{ id: backdropOf(tasteQuestions[start.step].choices[0].value), n: 0 }]);
  const timer = useRef<number>();
  const started = useRef(start.step > 0);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      if (scrollRaf.current) window.cancelAnimationFrame(scrollRaf.current);
    },
    []
  );

  // Warm this and the next question's photographs, so a glide or swipe never waits for one to load.
  useEffect(() => {
    [tasteQuestions[step], tasteQuestions[step + 1]].forEach((question) =>
      question?.choices.forEach((c) => {
        const img = new Image();
        img.src = photos[backdropOf(c.value)].src;
      })
    );
  }, [step]);

  const scrollToChoice = (idx: number, smooth = true) => {
    const strip = stripRef.current;
    const btn = choiceRefs.current[idx];
    if (!strip || !btn || strip.scrollWidth <= strip.clientWidth + 1) return;
    const maxScroll = strip.scrollWidth - strip.clientWidth;
    const target =
      idx === 0
        ? 0
        : idx === q.choices.length - 1
          ? maxScroll
          : Math.min(maxScroll, Math.max(0, btn.offsetLeft + btn.offsetWidth / 2 - strip.clientWidth / 2));
    if (smooth) skipScrollUntil.current = performance.now() + 500;
    strip.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
  };

  const q = tasteQuestions[step];
  const last = step === tasteQuestions.length - 1;

  // Measure whether the tabs overflow the rail (mobile/tablet) vs fit in one centered row (desktop).
  useLayoutEffect(() => {
    const strip = stripRef.current;
    if (!strip || searching) return;
    const measure = () => {
      const gap = parseFloat(window.getComputedStyle(strip).columnGap) || 12;
      const totalBtns = q.choices.reduce((sum, _, i) => sum + (choiceRefs.current[i]?.offsetWidth ?? 0), 0);
      const contentWidth = totalBtns + gap * Math.max(0, q.choices.length - 1);
      setOverflows(contentWidth > strip.clientWidth - 32);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(strip);
    return () => ro.disconnect();
  }, [step, searching, q.choices.length]);

  // Track the composer pill's vertical position at rest so we can FLIP-glide it smoothly when search opens/closes.
  useEffect(() => {
    const sync = () => {
      if (composerRef.current) lastComposerTop.current = composerRef.current.getBoundingClientRect().top;
    };
    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync);
    };
  }, [searching]);

  // Smooth FLIP glide on the search pill + soft backdrop dissolve when toggling between hero quiz and search.
  useLayoutEffect(() => {
    if (prevSearching.current === searching) return;
    const enteringSearch = searching;
    prevSearching.current = searching;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = composerRef.current;
    const fromTop = lastComposerTop.current;
    if (!reduced && el && fromTop != null) {
      const toTop = el.getBoundingClientRect().top;
      const dy = fromTop - toTop;
      if (Math.abs(dy) > 4) {
        el.style.transition = "none";
        el.style.transform = `translate3d(0, ${dy}px, 0)`;
        void el.offsetHeight;
        el.style.transition = "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "translate3d(0, 0, 0)";
        const clear = window.setTimeout(() => {
          el.style.transition = "";
          el.style.transform = "";
          lastComposerTop.current = el.getBoundingClientRect().top;
        }, 560);
        if (enteringSearch) {
          setDissolving(true);
          const done = window.setTimeout(() => setDissolving(false), 420);
          return () => {
            window.clearTimeout(clear);
            window.clearTimeout(done);
          };
        }
        return () => window.clearTimeout(clear);
      }
    }
    if (enteringSearch && !reduced) {
      setDissolving(true);
      const done = window.setTimeout(() => setDissolving(false), 420);
      return () => window.clearTimeout(done);
    }
  }, [searching]);

  // Reset the vibe rail to the first choice when moving to a new question.
  useEffect(() => {
    setPreviewIdx(0);
    setAutoPlay(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const id = window.requestAnimationFrame(() => stripRef.current?.scrollTo({ left: 0, behavior: "auto" }));
    return () => window.cancelAnimationFrame(id);
  }, [step]);

  const activeChoice = q.choices[previewIdx] ?? q.choices[0];
  const lit = picked ? backdropOf(picked) : backdropOf(activeChoice.value);
  const cycling = autoPlay && !railHovered && !inputHovered && !searching && !picked;

  // Auto-glide the horizontal vibe rail and full-bleed backdrop through each choice until the user interacts.
  useEffect(() => {
    if (!cycling) return;
    const id = window.setTimeout(() => {
      const next = (previewIdx + 1) % q.choices.length;
      setPreviewIdx(next);
      scrollToChoice(next, true);
    }, CYCLE_MS);
    return () => window.clearTimeout(id);
  }, [cycling, previewIdx, q.choices.length]);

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

  const selectVibe = (idx: number) => {
    setAutoPlay(false);
    setPreviewIdx(idx);
    scrollToChoice(idx, true);
    navigator.vibrate?.(8);
  };

  // Desktop only: hovering a tab previews its vibe, centers it, pauses the timer while hovered, and resumes autoplay from there on leave.
  const handleChoiceHover = (idx: number) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setRailHovered(true);
    if (picked || performance.now() < skipScrollUntil.current) return;
    const canAuto = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAutoPlay(canAuto);
    if (previewIdx !== idx) {
      setPreviewIdx(idx);
      scrollToChoice(idx, true);
    }
  };

  const handleChoiceClick = (value: string, idx: number) => {
    if (picked) return;
    if (previewIdx === idx) {
      choose(value);
      return;
    }
    selectVibe(idx);
  };

  const onStripScroll = () => {
    if (picked || performance.now() < skipScrollUntil.current) return;
    if (scrollRaf.current) window.cancelAnimationFrame(scrollRaf.current);
    scrollRaf.current = window.requestAnimationFrame(() => {
      const strip = stripRef.current;
      if (!strip) return;
      const maxScroll = strip.scrollWidth - strip.clientWidth;
      if (maxScroll <= 1) return;
      const progress = Math.min(1, Math.max(0, strip.scrollLeft / maxScroll));
      const closest = Math.round(progress * (q.choices.length - 1));
      setPreviewIdx((prev) => {
        if (prev !== closest) navigator.vibrate?.(6);
        return closest;
      });
    });
  };

  const onTouchStart = (e: TouchEvent<HTMLElement>) => {
    if (searching || picked || e.touches.length !== 1) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-hero-search], [data-vibe-strip], [data-vibe-grid]")) return;
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: TouchEvent<HTMLElement>) => {
    const startTouch = touchStart.current;
    touchStart.current = null;
    if (!startTouch || searching || picked) return;
    const endTouch = e.changedTouches[0];
    if (!endTouch) return;
    const dx = endTouch.clientX - startTouch.x;
    const dy = endTouch.clientY - startTouch.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    const nextIdx = dx < 0 ? Math.min(q.choices.length - 1, previewIdx + 1) : Math.max(0, previewIdx - 1);
    if (nextIdx !== previewIdx) selectVibe(nextIdx);
  };

  const back = () => {
    if (picked || step === 0) return;
    setStep(step - 1);
    saveQuizDraft({ profile, step: step - 1, editing: false });
  };

  return (
    <section
      aria-label="Taste quiz"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className={cn(
        "relative isolate flex flex-col items-center",
        // Soho's frame: a gutter in from the page's edges, from the header down to the foot of the screen.
        !searching && "min-h-[calc(100svh-var(--hero-top))] justify-center overflow-hidden bg-canvas px-0 py-20 text-center text-ink touch-pan-y max-lg:min-h-[calc(100svh-var(--hero-top)-4rem)] max-md:justify-start max-md:pb-[4.5rem] max-md:pt-2 md:bg-night md:px-4 md:text-on-image animate-fade-in"
      )}
      style={{ marginTop: searching ? "var(--hero-line-mt)" : 0 }}
    >
      {searching && dissolving && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-x-[var(--hero-edge)] top-[var(--hero-top)] -z-10 h-[calc(100svh-var(--hero-top))] overflow-hidden bg-night opacity-0 scale-[0.985] transition-[opacity,transform] duration-500 ease-ds-out max-md:hidden"
          style={{ animation: "hero-search-dissolve 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards" }}
        >
          {layers.slice(-1).map((l) => (
            <TastePhoto key={l.n} id={l.id} eager className="absolute inset-0" />
          ))}
          <span className="absolute inset-0 bg-gradient-to-b from-night/35 via-night/25 to-night/55" />
        </div>
      )}
      {!searching && (
        <>
          {/* The photograph under the finger fades in over the last one, slowly, with the smallest settling of its scale. */}
          {layers.map((l, i) => (
            <TastePhoto key={l.n} id={l.id} eager className={cn("absolute inset-0 -z-20 max-md:hidden", i > 0 && layers.length > 1 && "hero-photo-in")} />
          ))}
          <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-night/35 via-night/25 to-night/55 max-md:hidden" />

          {/* Phones: the question, its photographs and the progress sit together in one pale stone box that fills the
              screen down to the search line, the photographs taking whatever height is left. */}
          <div className="flex w-full flex-col items-center max-md:relative max-md:flex-1 max-md:bg-canvas-sunk max-md:px-3 max-md:pt-5">
            {step > 0 && (
              // Phones: at the foot of the box, in the progress row, a full 44px tall and clear of the photographs. Wider: the top corner of the photograph.
              <button
                type="button"
                onClick={back}
                className="absolute flex h-11 min-w-16 items-center gap-1 text-small font-medium underline-offset-4 transition-opacity duration-fast hover:underline active:opacity-60 max-md:bottom-0 max-md:left-3 md:left-6 md:top-2"
              >
                <ChevronLeft aria-hidden className="-ml-1 size-5" strokeWidth={1.5} />
                Back
              </button>
            )}
          <div key={q.dimension} className="flex w-full flex-col items-center max-md:flex-1">
            <Text as="h2" variant="display" tone="inherit" balance className="max-w-3xl max-md:text-headline">
              {q.prompt}
            </Text>

            {/* Mobile: large 2×2 tappable photo cards (single tap picks and advances) */}
            <div
              data-vibe-grid
              role="group"
              aria-label={q.prompt}
              className="mt-5 grid w-full flex-1 grid-cols-2 grid-rows-2 gap-2 md:hidden"
            >
              {q.choices.map((c) => {
                const on = picked === c.value;
                const swatch = photos[backdropOf(c.value)];
                return (
                  <button
                    key={c.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(c.value)}
                    className={cn(
                      "group relative flex min-h-24 w-full flex-col justify-end overflow-hidden bg-night p-3 text-left outline-none transition-[opacity,transform] duration-fast ease-ds-out active:scale-[0.98]",
                      picked && !on && "opacity-40"
                    )}
                  >
                    <img
                      src={swatch.src}
                      alt=""
                      aria-hidden
                      className={cn(
                        "absolute inset-0 size-full object-cover transition-transform duration-base ease-ds-out",
                        on ? "scale-[1.04]" : "group-active:scale-[1.03]"
                      )}
                      style={swatch.pos ? { objectPosition: swatch.pos } : undefined}
                    />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/25 to-transparent" />
                    <span className="relative flex items-end justify-between gap-2">
                      <span className="text-small font-medium leading-tight text-on-image">{c.label}</span>
                      <ArrowRight
                        aria-hidden
                        className={cn(
                          "size-4 shrink-0 text-on-image transition-transform duration-fast",
                          on ? "translate-x-0.5 opacity-100" : "opacity-75"
                        )}
                        strokeWidth={1.5}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Desktop: center-snapping horizontal vibe rail */}
            <div
              className={cn(
                "mx-auto mt-8 hidden w-full max-w-4xl md:block",
                overflows && "md:[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
              )}
            >
              <div
                ref={stripRef}
                data-vibe-strip
                role="group"
                aria-label={q.prompt}
                onPointerDown={() => setAutoPlay(false)}
                onTouchStart={() => setAutoPlay(false)}
                onScroll={overflows ? onStripScroll : undefined}
                className={cn(
                  "no-scrollbar flex items-center gap-3 py-1",
                  overflows ? "snap-x snap-proximity overflow-x-auto overscroll-x-contain px-4 scroll-px-4" : "justify-center"
                )}
              >
                {q.choices.map((c, idx) => {
                  const on = picked === c.value;
                  const centered = !picked && previewIdx === idx;
                  const swatch = photos[backdropOf(c.value)];
                  return (
                    <button
                      key={c.value}
                      ref={(el) => {
                        choiceRefs.current[idx] = el;
                      }}
                      type="button"
                      aria-pressed={on || centered}
                      onClick={() => handleChoiceClick(c.value, idx)}
                      onMouseEnter={() => handleChoiceHover(idx)}
                      onMouseLeave={() => setRailHovered(false)}
                      onFocus={() => {
                        if (previewIdx !== idx) selectVibe(idx);
                      }}
                      className={cn(
                        "group relative inline-flex h-11 shrink-0 snap-start cursor-pointer items-center gap-2.5 overflow-hidden whitespace-nowrap pl-1.5 pr-4 text-small font-medium outline-none transition-[background-color,color,opacity,transform] duration-base ease-ds-out active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night",
                        centered || on ? "scale-100 bg-[#121212] text-white opacity-100" : "scale-[0.94] bg-[#f0eeeb]/95 text-[#121212] opacity-85 hover:opacity-100",
                        picked && !on && "opacity-40"
                      )}
                    >
                      <img
                        src={swatch.src}
                        alt=""
                        aria-hidden
                        className="size-8 shrink-0 object-cover"
                        style={swatch.pos ? { objectPosition: swatch.pos } : undefined}
                      />
                      {c.label}
                      <ArrowRight
                        aria-hidden
                        className={cn(
                          "size-4 transition-[opacity,transform] duration-fast",
                          centered || on ? "translate-x-0.5 opacity-100" : "opacity-45 group-hover:opacity-80"
                        )}
                        strokeWidth={1.5}
                      />
                      {centered && cycling && (
                        <span
                          key={`${step}-${idx}`}
                          aria-hidden
                          className="hero-vibe-fill pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/85"
                          style={{ animationDuration: `${CYCLE_MS}ms` }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <Text variant="caption" tone="inherit" className="mt-3 text-on-image/80" aria-live="polite">
                Press the highlighted answer to choose it
              </Text>
            </div>
          </div>

          <div role="progressbar" aria-label="Question" aria-valuemin={1} aria-valuemax={tasteQuestions.length} aria-valuenow={step + 1} className="flex items-center gap-1.5 max-md:mt-1 max-md:h-11 md:mt-10">
            {tasteQuestions.map((_, i) => (
              <span key={i} className={cn("h-px w-6 transition-colors max-md:w-4 duration-slow", i <= step ? "bg-ink md:bg-on-image" : "bg-ink/20 md:bg-on-image/40")} />
            ))}
          </div>
          </div>
        </>
      )}

      {/* The field sits low in the frame, like a chat composer, and glides smoothly into the flow once it is used. */}
      <div
        ref={composerRef}
        onMouseEnter={() => {
          if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setInputHovered(true);
        }}
        onMouseLeave={() => setInputHovered(false)}
        className={cn("z-10 max-w-xl will-change-transform", searching ? "w-full" : "absolute inset-x-0 bottom-3 mx-auto md:inset-x-4 md:bottom-8")}
      >
        {children}
      </div>
    </section>
  );
};

export default HeroQuiz;
