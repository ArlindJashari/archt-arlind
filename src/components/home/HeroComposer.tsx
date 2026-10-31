import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { Text, cn } from "@/design-system";
import { closeKeyboard, touchScreen } from "@/lib/touch";

/**
 * For the guest who would rather not type: the search sentence built one question at a time, the way the
 * taste quiz asks (feeling first, then where, who, when). Each answer adds its phrase to the line ("I want to
 * disappear, by the sea, just the two of us, next summer"), so the reading and results follow as if typed.
 * One short row is shown at a time; the four names above it say where you are and take you back to change a
 * part. A small microphone lets the guest say it instead, and the last search waits quietly on the first step.
 */

const steps = [
  { id: "feeling", name: "Feeling", ask: "How do you want to feel?", phrases: ["I want to disappear", "I want to breathe", "I want to celebrate", "I want time with family", "I want privacy"] },
  { id: "where", name: "Where", ask: "Where would you like to be?", phrases: ["by the sea", "in the mountains", "by a lake", "in the countryside", "anywhere"] },
  { id: "who", name: "Who", ask: "Who is coming?", phrases: ["just the two of us", "for 4", "for 6", "for 10"] },
  { id: "when", name: "When", ask: "When?", phrases: ["this winter", "in spring", "next summer", "at Christmas"] },
] as const;

type StepId = (typeof steps)[number]["id"];
type Parts = Partial<Record<StepId, string>>;

const SEP = ", ";
const build = (parts: Parts) => steps.flatMap((s) => (parts[s.id] ? [parts[s.id]!] : [])).join(SEP);
// The answer as a short label: "disappear", "time with family".
const short = (phrase: string) => phrase.replace(/^I want (to )?/, "");

/** The tapped parts of a line, if the line is made of them only (and so can be edited by tapping). */
export const composedParts = (line: string): Parts | null => {
  const trimmed = line.trim();
  if (!trimmed) return {};
  const parts: Parts = {};
  for (const piece of trimmed.split(SEP)) {
    const step = steps.find((s) => (s.phrases as readonly string[]).includes(piece));
    if (!step || parts[step.id]) return null;
    parts[step.id] = piece;
  }
  return build(parts) === trimmed ? parts : null;
};

// The browser's speech recognition, where it has one (Chrome, Edge, Safari).
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
const SpeechRecognition = (): (new () => Recognition) | undefined =>
  typeof window === "undefined" ? undefined : ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as never;

const useSpeech = (onText: (text: string) => void) => {
  const [listening, setListening] = useState(false);
  const rec = useRef<Recognition | null>(null);
  const supported = !!SpeechRecognition();

  const start = () => {
    const Ctor = SpeechRecognition();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "en-US";
    r.interimResults = true;
    r.continuous = false;
    // The line fills as the guest speaks; the reading and results follow it live.
    r.onresult = (e) => onText(Array.from(e.results, (res) => res[0].transcript).join(" "));
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  };
  const stop = () => rec.current?.stop();
  useEffect(() => () => rec.current?.stop(), []);

  return { supported, listening, start, stop };
};

// With a mouse, tapping a choice keeps the line in focus (the guest can carry on typing). On a touch screen it puts
// the keyboard away instead, so the questions it covered can be seen.
const keepFocus = (e: { preventDefault: () => void }) => (touchScreen() ? closeKeyboard() : e.preventDefault());

export interface HeroComposerProps {
  query: string;
  /** Replace the search line (an answer, a spoken sentence, the last search). */
  onLine: (line: string) => void;
  recent: string[];
  /** Told whether a question is still on show, so the results can wait until the questions are done. */
  onAsking?: (asking: boolean) => void;
}

export const HeroComposer = ({ query, onLine, recent, onAsking }: HeroComposerProps) => {
  const parts = composedParts(query) ?? {};
  const empty = !query.trim();
  const speech = useSpeech(onLine);
  // Steps passed over without an answer; a fresh line starts the questions again.
  const [skipped, setSkipped] = useState<StepId[]>([]);
  const [chosen, setChosen] = useState<StepId | null>(null);
  useEffect(() => {
    if (empty) {
      setSkipped([]);
      setChosen(null);
    }
  }, [empty]);

  // The step on show: the one picked from the names above, else the first not yet answered or skipped.
  const next = steps.find((s) => !parts[s.id] && !skipped.includes(s.id));
  const step = steps.find((s) => s.id === chosen) ?? next;
  const advance = () => setChosen(null);
  const asking = !!step;
  useEffect(() => onAsking?.(asking), [asking, onAsking]);

  const answer = (phrase: string) => {
    onLine(build({ ...parts, [step!.id]: parts[step!.id] === phrase ? undefined : phrase }));
    advance();
  };
  const skip = () => {
    if (step) setSkipped((s) => [...s, step.id]);
    advance();
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Where you are: the four parts, each a way back to change it. */}
      <div className="flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Build your search" className="flex items-center gap-4">
          {steps.map((s) => {
            const current = step?.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={current}
                onMouseDown={keepFocus}
                onClick={() => setChosen(s.id)}
                className={cn(
                  "border-b pb-0.5 text-micro uppercase tracking-eyebrow transition-colors duration-base ease-ds-out",
                  current ? "border-ink text-ink" : parts[s.id] ? "border-transparent text-ink-soft hover:text-ink" : "border-transparent text-ink-subtle hover:text-ink"
                )}
              >
                {s.name}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1">
          {step && (
            <button type="button" onMouseDown={keepFocus} onClick={skip} className="rounded-full px-2.5 py-1 text-caption text-ink-soft transition-colors duration-fast hover:text-ink">
              Skip
            </button>
          )}
          {speech.supported && (
            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={speech.listening ? speech.stop : speech.start}
              aria-label={speech.listening ? "Stop listening" : "Say it instead"}
              aria-pressed={speech.listening}
              className={cn(
                "flex size-8 items-center justify-center rounded-full transition-colors duration-base ease-ds-out",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                speech.listening ? "animate-pulse bg-ink text-canvas" : "text-ink-soft hover:bg-ink/5 hover:text-ink"
              )}
            >
              {speech.listening ? <Square className="size-3 fill-current" /> : <Mic className="size-4" />}
            </button>
          )}
        </div>
      </div>

      {/* One question at a time. */}
      {step ? (
        <div key={step.id} className="flex animate-ds-rise flex-col gap-3">
          <Text variant="title" weight="regular">
            {speech.listening ? "Listening…" : step.ask}
          </Text>
          <div className="flex flex-wrap gap-2">
            {step.phrases.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={parts[step.id] === p}
                onMouseDown={keepFocus}
                onClick={() => answer(p)}
                className={cn(
                  "inline-flex h-9 items-center rounded-full border px-4 text-small transition-colors duration-base ease-ds-out",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                  parts[step.id] === p ? "border-ink bg-ink text-canvas" : "border-ink/15 hover:border-ink/40"
                )}
              >
                {short(p)}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <Text variant="small" tone="soft">
          Change any part above, or keep typing.
        </Text>
      )}

      {/* The last search, quietly, before anything is chosen. */}
      {empty && recent[0] && (
        <Text variant="caption" tone="soft">
          Last time:{" "}
          <button type="button" onMouseDown={keepFocus} onClick={() => onLine(recent[0])} className="font-medium text-ink underline-offset-4 hover:underline">
            {recent[0]}
          </button>
        </Text>
      )}
    </div>
  );
};
