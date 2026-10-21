import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../cn";

export interface DisplayInputProps {
  /** Fixed opening, e.g. "Today my soul is longing to". */
  prefix: string;
  /** Single words that rotate after the prefix. Keep them single words so the line never reflows. */
  words: string[];
  value: string;
  onChange: (value: string) => void;
  /** Called on Enter or on the arrow; receives the typed text, or the word on screen when empty. */
  onSubmit: (text: string) => void;
  label: string;
  intervalMs?: number;
  className?: string;
}

/**
 * The signature prompt: display-size ghost text with a caret. Only the last word rotates, in a slot sized
 * to the widest word, so nothing moves. Typing replaces the prompt and the send arrow follows the text.
 */
export const DisplayInput = ({ prefix, words, value, onChange, onSubmit, label, intervalMs = 2800, className }: DisplayInputProps) => {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"in" | "out" | "pre">("in");
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const cycle = setInterval(() => {
      setPhase("out");
      timers.push(
        setTimeout(() => {
          setIndex((i) => (i + 1) % words.length);
          setPhase("pre");
          timers.push(setTimeout(() => setPhase("in"), 40));
        }, 400)
      );
    }, intervalMs);
    return () => {
      clearInterval(cycle);
      timers.forEach(clearTimeout);
    };
  }, [words.length, intervalMs]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(value.trim() ? value : words[index]);
  };

  return (
    <form
      onSubmit={submit}
      className={cn("relative cursor-text", className)}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("button")) inputRef.current?.focus();
      }}
    >
      <div className="relative h-[1em] text-display">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn("relative inline-grid", value ? "max-w-[calc(100%-1.2em)]" : "w-full")}>
            <span aria-hidden="true" className="invisible col-start-1 row-start-1 overflow-hidden whitespace-pre pr-[0.08em]">
              {value || " "}
            </span>
            <input
              id={id}
              ref={inputRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              aria-label={label}
              enterKeyHint="search"
              autoComplete="off"
              className="absolute left-0 top-[-0.35em] h-[1.7em] w-full cursor-text bg-transparent text-center text-ink outline-none [font:inherit] [letter-spacing:inherit]"
              style={{ caretColor: value ? undefined : "transparent" }}
            />
          </span>
          {value && (
            <button
              type="submit"
              aria-label="Search"
              className="ml-[0.2em] grid size-[0.9em] shrink-0 place-items-center rounded-full bg-ink text-canvas transition-opacity duration-base hover:opacity-80"
            >
              <ArrowRight className="size-[0.4em]" />
            </button>
          )}
        </div>

        {!value && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center text-ink-ghost">
            <span className="whitespace-nowrap">
              <span className="mr-[0.06em] inline-block h-[0.95em] w-[max(1.5px,0.045em)] animate-ds-caret bg-ink align-[-0.1em]" />
              {prefix}{" "}
              <span className="inline-grid text-left align-baseline">
                {words.map((word) => (
                  <span key={word} className="invisible col-start-1 row-start-1">
                    {word}
                  </span>
                ))}
                <span
                  className={cn(
                    "col-start-1 row-start-1",
                    phase === "in" && "translate-y-0 opacity-100 transition-[opacity,transform] duration-slow ease-ds-out",
                    phase === "out" && "-translate-y-[0.25em] opacity-0 transition-[opacity,transform] duration-base ease-ds-in",
                    phase === "pre" && "translate-y-[0.25em] opacity-0"
                  )}
                >
                  {words[index]}
                </span>
              </span>
            </span>
          </div>
        )}
      </div>
    </form>
  );
};
