import { useEffect, useRef, useState } from "react";
import { Text, cn } from "@/design-system";
import { closeKeyboard, touchScreen } from "@/lib/touch";
import { composerPhotos } from "@/data/composerPhotos";

/**
 * For the guest who would rather not type: the search sentence built one question at a time, the way the
 * taste quiz asks. Each answer adds its phrase to the line ("I want to disappear, by the sea, just the two of us,
 * next summer, a minimalist house, with a spa"), so the reading and results follow as if typed.
 *
 * The four essentials come first (feeling, where, who, when) and the results wait for them. Then the rest of the
 * taste quiz's questions (purpose, architecture, interior, kind of stay, the feature that matters most) carry on
 * above the results, each answer narrowing them; every one can be skipped. One short row is shown at a time; the
 * names above it say where you are and take you back to change a part. The last search waits quietly on the first
 * step. (Saying it instead is the hero's microphone, under the line: see `useSpeech`.)
 *
 * Every phrase is one the search reads (see `intent.ts` and `themes.ts`), and none holds a comma, which joins parts.
 */

const steps = [
  {
    id: "feeling",
    name: "Feeling",
    ask: "How do you want to feel?",
    phrases: ["I want to disappear", "I want to breathe", "I want to celebrate", "I want time with family", "I want privacy", "I want romance", "I want adventure"],
    essential: true,
  },
  { id: "where", name: "Where", ask: "Where would you like to be?", phrases: ["by the sea", "in the mountains", "by a lake", "in the countryside", "near a town", "anywhere"], essential: true },
  { id: "who", name: "Who", ask: "Who is coming?", phrases: ["just me", "just the two of us", "for 4", "for 6", "for 10"], essential: true },
  { id: "when", name: "When", ask: "When?", phrases: ["this winter", "in spring", "next summer", "at Christmas"], essential: true },
  // The rest of the taste quiz, to narrow what is shown.
  { id: "purpose", name: "Purpose", ask: "What is the trip for?", phrases: ["to rest", "to explore", "for wellness", "for adventure"], essential: false },
  { id: "style", name: "Style", ask: "Which architecture draws you?", phrases: ["a minimalist house", "a traditional house", "a contemporary house", "an organic house"], essential: false },
  { id: "interior", name: "Interior", ask: "And inside?", phrases: ["natural interiors", "rustic interiors", "refined modern interiors", "eclectic interiors"], essential: false },
  { id: "stay", name: "Stay", ask: "What kind of place?", phrases: ["a villa of our own", "a chalet", "a farmhouse", "an architectural landmark"], essential: false },
  { id: "feature", name: "Must-have", ask: "What matters most?", phrases: ["with a private pool", "with a spa", "with a view", "with beautiful architecture"], essential: false },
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
  /** The guest is saying the line out loud: the question gives way to "Listening…". */
  listening?: boolean;
}

export const HeroComposer = ({ query, onLine, recent, onAsking, listening }: HeroComposerProps) => {
  const parts = composedParts(query) ?? {};
  const empty = !query.trim();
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
  // Only the essentials hold the results back; the questions after them refine what is already shown.
  const asking = !!next?.essential;
  useEffect(() => onAsking?.(asking), [asking, onAsking]);
  // On a narrow screen the names scroll sideways: the one on show is kept in view (sideways only, never the page).
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = tabs.current;
    const tab = row?.querySelector<HTMLElement>("[aria-selected=true]");
    if (!row || !tab) return;
    const left = tab.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + tab.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left: left - row.clientWidth / 2 + tab.offsetWidth / 2, behavior: "smooth" });
  }, [step?.id]);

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
      {/* Where you are: the parts, each a way back to change it (one row that scrolls sideways when narrow). */}
      <div className="flex items-center justify-between gap-3">
        <div ref={tabs} role="tablist" aria-label="Build your search" className="no-scrollbar -mx-2 -my-3.5 flex min-w-0 items-center gap-4 overflow-x-auto px-2 py-3.5 [&>*]:shrink-0">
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
                  // A thumb-sized target around the small name, without moving it.
                  "relative border-b pb-0.5 text-micro uppercase tracking-eyebrow transition-colors duration-base ease-ds-out after:absolute after:-inset-x-2 after:-inset-y-3.5 after:content-['']",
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
        </div>
      </div>

      {/* One question at a time. */}
      {step ? (
        <div key={step.id} className="flex animate-ds-rise flex-col gap-3">
          <Text variant="title" weight="regular">
            {listening ? "Listening…" : step.ask}
          </Text>
          <div className="flex flex-wrap gap-2">
            {step.phrases.map((p, i) => {
              const photo = composerPhotos[p];
              const picked = parts[step.id] === p;
              return photo ? (
                // Every answer is a pill filled with its photograph (see composerPhotos): darkened for the words,
                // brighter and closer on hover, ringed once chosen. The pills arrive one after another.
                <button
                  key={p}
                  type="button"
                  aria-pressed={picked}
                  onMouseDown={keepFocus}
                  onClick={() => answer(p)}
                  className={cn(
                    "group relative inline-flex h-12 animate-ds-pop items-center gap-2 overflow-hidden rounded-full px-6 text-small font-medium text-on-image",
                    "transition-transform duration-base ease-ds-out hover:-translate-y-0.5",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                    picked && "ring-2 ring-ink ring-offset-2 ring-offset-canvas"
                  )}
                  style={{ animationDelay: `${i * 45}ms` }}
                >
                  {/* A detail photograph is a crop of a larger one: drawn in towards its subject (`zoom`). */}
                  <span aria-hidden className="absolute inset-0" style={photo.zoom ? { transform: `scale(${photo.zoom})`, transformOrigin: photo.pos } : undefined}>
                    <img
                      src={photo.src}
                      alt=""
                      loading="lazy"
                      className="size-full scale-105 object-cover transition-transform duration-slow ease-ds-out group-hover:scale-125"
                      style={{ objectPosition: photo.pos }}
                    />
                  </span>
                  <span aria-hidden className={cn("absolute inset-0 transition-colors duration-base ease-ds-out", picked ? "bg-black/40" : "bg-gradient-to-t from-black/50 via-black/25 to-black/5 group-hover:from-black/40 group-hover:via-black/10 group-hover:to-transparent")} />
                  <span className="relative [text-shadow:0_1px_8px_rgb(0_0_0/0.35)]">{short(p)}</span>
                  {picked && (
                    <svg aria-hidden viewBox="0 0 12 12" className="relative size-3 fill-none stroke-current" strokeWidth={1.75}>
                      <path d="M2.5 6.2 5 8.5 9.5 3.5" />
                    </svg>
                  )}
                </button>
              ) : (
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
              );
            })}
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
