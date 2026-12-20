import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { Button, cn } from "@/design-system";
import { lineStyle, longestPrompt, promptPrefix, promptWords } from "@/components/search/line";

const u = (n: number) => "calc(" + n + " * var(--u))";
const heroMeasures =
  "[--hero-top:var(--ds-nav-h)] [--hero-edge:calc(36*var(--u))] [--hero-line-mt:calc(40*var(--u))] " +
  "max-sm:[--hero-edge:16px] max-sm:[--hero-line-mt:8px]";
const heroVars = { "--u": "var(--ds-u)" } as CSSProperties;

const HeroSection = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [wordIndex, setWordIndex] = useState(0);
  const [wordPhase, setWordPhase] = useState<"in" | "out" | "pre">("in");
  const [describeOpen, setDescribeOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const cycle = window.setInterval(() => {
      setWordPhase("out");
      timers.push(
        window.setTimeout(() => {
          setWordIndex((index) => (index + 1) % promptWords.length);
          setWordPhase("pre");
          timers.push(window.setTimeout(() => setWordPhase("in"), 40));
        }, 400)
      );
    }, 2800);
    return () => {
      window.clearInterval(cycle);
      timers.forEach(window.clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (params.has("describe") || params.has("search")) setDescribeOpen(true);
  }, [params]);

  useEffect(() => {
    if (describeOpen) inputRef.current?.focus();
  }, [describeOpen]);

  const submitPrompt = (event: FormEvent) => {
    event.preventDefault();
    if (!prompt.trim()) return;
    navigate("/matches?prompt=" + encodeURIComponent(prompt.trim()));
  };

  return (
    <section
      className={cn("flex bg-[#fffef7] dark:bg-[#000000]", heroMeasures)}
      style={{
        ...heroVars,
        minHeight: "max(100svh, calc(544 * var(--u)))",
        padding: "var(--hero-top) 0 " + u(23),
      }}
    >
      <div className="relative flex flex-1 flex-col overflow-hidden text-[#000000] dark:text-[#fffef7]">
        <div className="relative flex flex-1 flex-col" style={{ padding: "0 var(--hero-edge)" }}>
          <div className="flex flex-1 flex-col items-center justify-center">
            <h1 className="w-full animate-fade-in text-center font-serif font-light text-[#b7b1ab] dark:text-[#6f6a65] max-sm:text-left" style={{ marginTop: "var(--hero-line-mt)", containerType: "inline-size" }}>
              <span style={lineStyle(longestPrompt)}>
                <span className="sm:whitespace-nowrap max-sm:text-balance">
                  {promptPrefix}{" "}
                  <span className="inline-grid align-baseline text-left">
                    {promptWords.map(({ word }) => (
                      <span key={word} className="invisible col-start-1 row-start-1">{word}</span>
                    ))}
                    <span
                      className={`col-start-1 row-start-1 ${
                        wordPhase === "in"
                          ? "opacity-100 translate-y-0 transition-[opacity,transform] duration-500 ease-out"
                          : wordPhase === "out"
                            ? "opacity-0 -translate-y-[0.25em] transition-[opacity,transform] duration-300 ease-in"
                            : "opacity-0 translate-y-[0.25em]"
                      }`}
                    >
                      {promptWords[wordIndex].word}
                    </span>
                  </span>
                </span>
              </span>
            </h1>

            <div className="mt-7 flex max-w-2xl flex-col items-center gap-4 text-center max-sm:mt-6">
              <p className="text-body text-ink-soft">
                Find the architecture that feels like you. Twelve visual scenes reveal the way you respond to space, atmosphere and place.
              </p>
              <Button size="lg" onClick={() => navigate("/quiz/play")}>
                Discover your spatial identity · 12 scenes · 2 min
              </Button>
              <button
                type="button"
                onClick={() => setDescribeOpen((open) => !open)}
                className="min-h-11 text-small underline underline-offset-4 decoration-ink/30 hover:decoration-ink"
                aria-expanded={describeOpen}
              >
                Already know what you want? Describe it.
              </button>
            </div>

            {describeOpen && (
              <form
                onSubmit={submitPrompt}
                data-hero-search
                className="relative mx-auto mt-5 flex min-h-12 w-full max-w-3xl animate-fade-in items-center gap-2 bg-[#000000]/[0.07] px-3 py-1.5 dark:bg-[#fffef7]/10"
              >
                <Search aria-hidden className="size-5 shrink-0 text-ink-soft" strokeWidth={2} />
                <input
                  ref={inputRef}
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="A quiet house by the sea, somewhere to disappear…"
                  aria-label="Describe the place you are longing for"
                  className="h-10 min-w-0 flex-1 bg-transparent text-[16px] font-normal outline-none placeholder:text-ink-soft"
                />
                <Button type="submit" size="md" disabled={!prompt.trim()}>Continue</Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
