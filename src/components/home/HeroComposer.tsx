import { useEffect, useRef, useState } from "react";
import { History } from "lucide-react";
import { Text, cn } from "@/design-system";
import { closeKeyboard, touchScreen } from "@/lib/touch";
import { composerPhotos } from "@/data/composerPhotos";
import { readIntent, type Intent } from "@/lib/intent";

/**
 * For the guest who would rather not type: the search sentence built one question at a time, the way the
 * taste quiz asks. Each answer adds its phrase to the line ("I want to disappear, by the sea, just the two of us,
 * next summer, a minimalist house, with a spa"), so the reading and results follow as if typed.
 *
 * The four essentials come first (feeling, where, who, when) and the results wait for them. Then the rest of the
 * taste quiz's questions (purpose, architecture, interior, kind of stay, the feature that matters most) carry on
 * above the results, each answer narrowing them; every one can be skipped. One short row is shown at a time; the
 * names above it say where you are and take you back to change a part. The last search waits quietly on the first
 * step.
 *
 * Typing does not put the questions away: what the words already say is read as answers (see `readParts`) and lit,
 * so the questions carry on from what is still unsaid, and a tapped answer joins the typed words. (Saying it instead is the hero's microphone, under the line: see `useSpeech`.)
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

// Reading a typed line as answers ---------------------------------------------------------------------

/**
 * Whether a typed line already gives an answer, per phrase: what the search reads from the line (feeling, themes,
 * party, month) or the words themselves. Within a step the tests do not overlap, so one answer at most is lit.
 */
type Reads = (i: Intent, q: string) => boolean;
const theme = (t: Intent["themes"][number]): Reads => (i) => i.themes.includes(t);
const words = (re: RegExp): Reads => (_, q) => re.test(q);
const ROMANCE = /romanc|romantic|honeymoon|anniversar/;
const ADVENTURE = /\b(?:want|need|crave|feel|feeling|up for|looking for)\s+(?:an?\s+|some\s+)?adventur|adventurous|^\s*adventure/;
const month = (...ms: number[]): Reads => (i) => !!i.when && ms.includes(i.when.month);

const reads: Record<string, Reads> = {
  "I want to disappear": (i) => i.feeling === "disconnect",
  "I want to breathe": (i, q) => i.feeling === "nature" && !ADVENTURE.test(q),
  "I want to celebrate": (i) => i.feeling === "celebrate",
  "I want time with family": (i) => i.feeling === "family",
  "I want privacy": (i, q) => i.feeling === "privacy" && !ROMANCE.test(q),
  "I want romance": (i, q) => i.feeling === "privacy" && ROMANCE.test(q),
  "I want adventure": words(ADVENTURE),
  "by the sea": theme("sea"),
  "in the mountains": theme("mountains"),
  "by a lake": theme("lake"),
  "in the countryside": theme("countryside"),
  "near a town": (i, q) => i.themes.includes("village") && !/explor|sightseeing|culture/.test(q),
  anywhere: words(/\banywhere\b/),
  "just me": (i) => i.guests === 1 || i.company === "alone",
  "just the two of us": (i) => i.guests === 2,
  "for 4": (i) => i.guests === 4,
  "for 6": (i) => i.guests === 6,
  "for 10": (i) => i.guests === 10,
  "this winter": (i, q) => month(12, 1, 2)(i, q) && !/christmas|xmas/.test(q),
  "in spring": month(3, 4, 5),
  "next summer": month(6, 7, 8),
  "at Christmas": words(/christmas|xmas/),
  "to rest": words(/\b(?:rest|relax\w*|recharge|unwind\w*|recover)\b/),
  "to explore": words(/explor|sightseeing|culture/),
  "for wellness": words(/wellness|yoga|meditat|detox|retreat/),
  "for adventure": words(/\bfor (?:an? |some )?adventures?\b/),
  "a minimalist house": words(/minimal/),
  "a traditional house": words(/traditional|historic|old[- ]world|heritage|classic/),
  "a contemporary house": words(/contemporary|modern(?! interiors?)|sleek|concrete|glass house/),
  "an organic house": words(/organic/),
  "natural interiors": words(/natural (?:interiors?|materials?|textures?)|warm and natural|earthy|wood and stone/),
  "rustic interiors": words(/rustic/),
  "refined modern interiors": words(/refined|elegant|modern interiors?/),
  "eclectic interiors": words(/eclectic|artful|bohemian|boho|quirky|art[- ]filled/),
  "a villa of our own": words(/(?:villa|house|place) (?:of|to) (?:our|my) own|(?:whole|entire|private) (?:villa|house)|exclusive use/),
  "a chalet": words(/chalet|cabin|lodge/),
  "a farmhouse": words(/farm ?house|\bfarm\b|masseria|finca|quinta|\bestate\b/),
  "an architectural landmark": words(/landmark|iconic|architectural (?:stay|gem|house)|architect[- ]designed|award[- ]winning/),
  "with a private pool": words(/\bpools?\b|swim/),
  "with a spa": words(/\b(?:spa|sauna|hammam|hot ?tubs?|jacuzzi)\b/),
  "with a view": words(/\bviews?\b|panoram|overlooking/),
  "with beautiful architecture": words(/(?:beautiful|striking|stunning|amazing|great|remarkable|unique|interesting) architecture/),
};

/**
 * The answers a line gives: its own parts when it was built by tapping, else what the typed words already say
 * ("with my wife by the sea in july" answers Where, Who and When), so the questions carry on from there.
 */
export const readParts = (line: string): Parts => {
  const tapped = composedParts(line);
  if (tapped) return tapped;
  const q = line.toLowerCase();
  const i = readIntent(line);
  const parts: Parts = {};
  for (const s of steps) {
    const hit = (s.phrases as readonly string[]).find((p) => reads[p]?.(i, q));
    if (hit) parts[s.id] = hit;
  }
  return parts;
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
  // A typed line keeps the questions too: what it already says is answered (lit), and the next question follows.
  const typed = composedParts(query) === null;
  const parts = readParts(query);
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
  // (A typed line shows its results as it goes: it is never held back.)
  const asking = !typed && !!next?.essential;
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
    if (!typed) onLine(build({ ...parts, [step!.id]: parts[step!.id] === phrase ? undefined : phrase }));
    else {
      // Typed: a tapped answer joins the words (", by the sea"); tapped again, it leaves them.
      const pieces = query.trim().split(SEP);
      onLine(pieces.includes(phrase) ? pieces.filter((x) => x !== phrase).join(SEP) : `${query.trim().replace(/[,\s]+$/, "")}${SEP}${phrase}`);
    }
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
        <div ref={tabs} role="tablist" aria-label="Build your search" className="no-scrollbar -mx-2 -my-3.5 flex min-w-0 items-center gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain px-2 py-3.5 [&>*]:shrink-0">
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
            <button type="button" onMouseDown={keepFocus} onClick={skip} className=" px-2.5 py-1 text-caption text-ink-soft transition-colors duration-fast hover:text-ink">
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
                    "group relative inline-flex h-12 animate-ds-pop items-center gap-2 overflow-hidden px-6 text-small font-medium text-on-image",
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
                    <svg aria-hidden viewBox="0 0 12 12" className="relative size-3 fill-none stroke-current" strokeWidth={1.5}>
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
                  "inline-flex h-9 items-center border px-4 text-small transition-colors duration-base ease-ds-out",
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

      {/* Phones: the recent searches as Unsplash lists them, a row each, before anything is written. */}
      {empty && recent.length > 0 && (
        <ul aria-label="Recent searches" className="sm:hidden">
          {recent.slice(0, 4).map((line) => (
            <li key={line}>
              <button type="button" onMouseDown={keepFocus} onClick={() => onLine(line)} className="flex min-h-14 w-full items-center gap-4 border-b border-ink/10 py-3 text-left">
                <History className="size-5 shrink-0 text-ink-soft" strokeWidth={1.5} />
                <Text as="span" variant="body" className="min-w-0 truncate">
                  {line}
                </Text>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* The last search, quietly, before anything is chosen. */}
      {empty && recent[0] && (
        <Text variant="caption" tone="soft" className="max-sm:hidden">
          Last time:{" "}
          <button type="button" onMouseDown={keepFocus} onClick={() => onLine(recent[0])} className="font-medium text-ink underline-offset-4 hover:underline">
            {recent[0]}
          </button>
        </Text>
      )}
    </div>
  );
};
