import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Mic, Square, X } from "lucide-react";
import { collectionsHref } from "@/lib/search";
import { cn, lockScroll } from "@/design-system";
import { HeroSearchPanel, useHeroSearch, type SearchOption } from "./HeroSearch";
import { HeroSuggestions } from "./HeroSuggestions";
import { clearRecentSearches, recentSearches, rememberSearch } from "@/lib/recent";
import { closeKeyboard, touchScreen } from "@/lib/touch";
import { HeroNotes } from "@/components/home/HeroNotes";
import { HeroVoice } from "./HeroVoice";
import HeroQuiz from "./HeroQuiz";
import { useSpeech } from "./useSpeech";
import { hairlineOffset, lineStyle, longestPrompt, promptWords } from "@/components/search/line";

// Every size in the hero is expressed in "reference pixels": the layout was drawn on a 744x544 board,
// and --u is the length of one of those pixels, scaled to whichever viewport side is the limiting one.
const u = (n: number) => `calc(${n} * var(--u))`;
// Small copy never drops below a readable size, whatever the scale (12px: comfortable on a phone).
const text = (n: number) => `max(12px, ${u(n)})`;

// Full-sentence natural prompts cycled when the search field is opened, showing that mood, party, place and
// budget can all be written in plain English and filtered live.
const examplePrompts = [
  "A quiet week in Italy for two, private pool, under €15k…",
  "Celebrate with 10 friends by the sea in Greece…",
  "Heal with my partner somewhere secluded in the mountains…",
  "Slow family time in Tuscany with a garden, under €20k…",
];

// The longest line the search takes. Real searches run to about 150 letters ("a quiet week with my wife and
// our two kids in Italy in August, with a pool and a chef, under 20k"); this leaves room past that, while a
// pasted page cannot take over the hero. Near the end, the letters left are shown.
const MAX_LINE = 240;
const WARN_AT = MAX_LINE - 40;

// Phones follow Unsplash's mobile layout (a plain header, a pill search, tabs and a feed, a drop-down menu). These
// measures differ there; everything else in the hero reads them, so wide screens keep the board-scaled values.
const heroMeasures =
  "[--hero-top:var(--ds-nav-h)] [--hero-edge:var(--ds-gutter)] [--hero-line-mt:calc(40*var(--u))] [--hero-panel-gap:8px] " +
  "max-sm:[--hero-line-mt:8px] max-sm:[--hero-panel-gap:12px]";

const heroVars = {
  // The design system's board pixel (tokens.css), which also sets every page's gutter.
  "--u": "var(--ds-u)",
} as CSSProperties;

const HeroSection = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // ?q=… arrives with a search already written (a shared or campaign link): the line is filled and the panel opens.
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [wordIndex, setWordIndex] = useState(0);
  // out: fading up and away, pre: parked below (no transition), in: settled in place.
  const [wordPhase, setWordPhase] = useState<"in" | "out" | "pre">("in");
  const searchRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // The search panel: open while the line has focus; `active` is the suggestion picked with the arrow keys.
  const [searchOpen, setSearchOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [touch] = useState(touchScreen);
  const search = useHeroSearch(query);
  // Phones (the hero's `sm` breakpoint): opening the search gives it the whole screen, as on Unsplash, so the
  // landing below (tabs, feed, links) steps aside for as long as it is open.
  const [phone, setPhone] = useState(() => window.matchMedia("(max-width: 639px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = () => setPhone(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  // An empty line shows Unsplash's menu of ways in (recent and trending searches, feelings, places).
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    if (searchOpen) setRecent(recentSearches());
  }, [searchOpen]);
  // The panel shows while the line has focus and there is something to show: the composer, or what is typed.
  // (The composer's questions stay while typing, so there is always something to show.)
  const panelOpen = searchOpen;
  // Searching (words typed, or the composer's questions answered): the landing below steps aside and the
  // results fill this screen. 
  const searching = panelOpen && search.visible;
  // The landing below (the vibe row, the links) stays until something takes its place: it folds away only once
  // the villas that fit are there to show, never while the line is half written ("I want…" only offers endings).
  const replaced = searching && search.results.length > 0;
  // Saying it instead: the spoken words fill the line as they come, and the panel follows them as if typed.
  // (Here, not in the composer, which steps aside as soon as the line is no longer built by tapping.)
  const speech = useSpeech((line) => {
    setQuery(line.slice(0, MAX_LINE));
    setSearchOpen(true);
  });
  const toggleSpeech = () => {
    if (speech.listening) return speech.stop();
    setSearchOpen(true);
    speech.start();
  };
  // Where the search bar ends in the viewport, so the results fill the rest of the screen.
  // Measure the enclosing quiz section (which has no FLIP transform) and re-measure whenever the panel opens or query wraps.
  const [lineBottom, setLineBottom] = useState(0);
  useEffect(() => {
    const form = formRef.current;
    if (!form || touchScreen()) return;
    const quiz = form.closest("section");
    const measure = () => {
      const bottom = (quiz ?? form).getBoundingClientRect().bottom;
      setLineBottom(Math.max(0, Math.round(bottom)));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(form);
    if (quiz) ro.observe(quiz);
    measure();
    const raf = window.requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [panelOpen, searching, query]);

  // With a mouse, the page holds still while searching: no scrolling on past the hero (the results scroll inside their
  // panel). Never on a touch screen: there the results are part of the page and it scrolls as any page does. Holding it
  // left the page stuck once the on-screen keyboard closed, since the browser moves the page itself as the keyboard goes.
  useEffect(() => {
    if (!searching || touch) return;
    const root = document.documentElement;
    const unlock = lockScroll();
    // Other floating buttons (the concierge) step aside on phones, where "Show N villas" takes the bottom edge.
    root.dataset.heroSearching = "";
    // Only the results scroll, and the vibe row sideways (a vertical turn of the wheel over it would otherwise reach
    // the smooth scroll and carry the page down to the sections below).
    const hold = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.closest?.("#hero-search-panel [role=listbox], [data-hero-search] textarea")) return;
      if (target.closest?.("[data-hero-vibes]") && (!(e instanceof WheelEvent) || Math.abs(e.deltaX) > Math.abs(e.deltaY))) return;
      e.preventDefault();
      e.stopPropagation();
    };
    // And whatever else would move the page (the smooth scroll finishing a glide, a focus)
    // is put back: the page stays exactly where the search began.
    const y = window.scrollY;
    const pin = () => {
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    };
    document.addEventListener("wheel", hold, { capture: true, passive: false });
    window.addEventListener("scroll", pin);
    return () => {
      unlock();
      delete root.dataset.heroSearching;
      document.removeEventListener("wheel", hold, { capture: true });
      window.removeEventListener("scroll", pin);
    };
  }, [searching, touch]);

  // Opening the search on a touch screen, the line moves up to the top of the page while the browser is still scrolling
  // to where it was tapped, which would leave it under the header. The page is put back to the top as the keyboard
  // settles, and left alone from the moment a finger moves it.
  useEffect(() => {
    if (!panelOpen || !touch) return;
    const settle = () => {
      if (window.scrollY > 0) window.scrollTo(0, 0);
    };
    const vv = window.visualViewport;
    const stop = () => {
      window.removeEventListener("scroll", settle);
      window.removeEventListener("touchmove", stop);
      vv?.removeEventListener("resize", settle);
      window.clearTimeout(done);
    };
    const done = window.setTimeout(stop, 1200);
    settle();
    window.addEventListener("scroll", settle, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    vv?.addEventListener("resize", settle);
    return stop;
  }, [panelOpen, touch]);

  // The on-screen keyboard. While the line has focus on a touch screen the keyboard is up: its Search key is the
  // way to search, so what is pinned to the foot of the screen steps aside (it would sit behind the keyboard).
  const [lineFocused, setLineFocused] = useState(false);
  useEffect(() => {
    if (!lineFocused || !touchScreen()) return;
    const root = document.documentElement;
    root.dataset.keyboard = "";
    // Android's back button puts the keyboard away but leaves the line focused: watch the visible height for it.
    const vv = window.visualViewport;
    let up = false;
    const onResize = () => {
      if (!vv) return;
      const covered = window.innerHeight - vv.height * vv.scale > 120;
      if (covered) root.dataset.keyboard = "";
      else if (up) delete root.dataset.keyboard;
      up = covered;
    };
    vv?.addEventListener("resize", onResize);
    return () => {
      vv?.removeEventListener("resize", onResize);
      delete root.dataset.keyboard;
    };
  }, [lineFocused]);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv || !searching || touch) return;
    const root = document.documentElement;
    const sync = () => root.style.setProperty("--seen-bottom", `${vv.height + vv.offsetTop}px`);
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      root.style.removeProperty("--seen-bottom");
    };
  }, [searching, touch]);

  // Back to the landing: the line emptied and closed.
  const clearSearch = () => {
    setQuery("");
    setSearchOpen(false);
    searchRef.current?.blur();
  };

  useEffect(() => setActive(-1), [query]);

  useEffect(() => {
    // ?search (the header's search) opens the line empty.
    if (!searchParams.get("q") && !searchParams.has("search")) return;
    searchRef.current?.focus({ preventScroll: true });
    setSearchOpen(true);
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close on a press anywhere outside the line and the panel.
  useEffect(() => {
    if (!searchOpen) return;
    const onPress = (e: Event) => {
      if (!(e.target as HTMLElement).closest("[data-hero-search], #hero-search-panel")) setSearchOpen(false);
    };
    // On a touch screen a finger landing there may be starting a scroll: only a finished tap counts, and with words on
    // the line the results stay (the × closes them), so nothing folds away under a page being read.
    if (touch && query.trim()) return;
    const press = touch ? "click" : "pointerdown";
    document.addEventListener(press, onPress);
    return () => document.removeEventListener(press, onPress);
  }, [searchOpen, touch, query]);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const cycle = setInterval(() => {
      setWordPhase("out");
      timers.push(
        setTimeout(() => {
          setWordIndex((i) => (i + 1) % promptWords.length);
          setWordPhase("pre");
          timers.push(setTimeout(() => setWordPhase("in"), 40));
        }, 400)
      );
    }, 2800);
    return () => {
      clearInterval(cycle);
      timers.forEach(clearTimeout);
    };
  }, []);

  const runSearch = () => {
    if (query.trim()) rememberSearch(query);
    const { target, touched } = search;
    // Submitting an empty, untouched line searches for the word currently on screen.
    const feeling = query.trim() || touched ? target.feeling : promptWords[wordIndex].feeling;
    navigate(collectionsHref({ ...target, feeling }));
  };

  const pick = (option: SearchOption) => {
    if (option.kind === "line") {
      setQuery(option.line);
      searchRef.current?.focus({ preventScroll: true });
      return;
    }
    // Leaving for a villa: the line that led there is worth offering again next time.
    rememberSearch(query);
    navigate(option.kind === "offer" ? `/villa/${option.villa.id}?offer=${option.month}` : `/villa/${option.villa.id}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (panelOpen && active >= 0 && search.options[active]) pick(search.options[active]);
    else runSearch();
  };

  const handleSearchKeys = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const count = search.options.length;
    // The line wraps but is one line: Enter searches, it never starts a new line.
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    } else if (e.key === "Escape") {
      setSearchOpen(false);
      searchRef.current?.blur();
    } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && count) {
      e.preventDefault();
      setSearchOpen(true);
      const next = e.key === "ArrowDown" ? (active + 1) % count : active <= 0 ? count - 1 : active - 1;
      setActive(next);
      document.getElementById(`hero-opt-${next}`)?.scrollIntoView({ block: "nearest" });
    }
  };

  return (
    <section
      className={cn("flex bg-[#fffef7] dark:bg-[#000000]", heroMeasures)}
      style={{
        ...heroVars,
        minHeight: "max(100svh, calc(544 * var(--u)))",
        // Searching, no bottom margin: the results run off the screen's edge.
        padding: `var(--hero-top) 0 ${replaced ? "0px" : u(23)}`,
      }}
    >
      <div
        className="relative flex-1 flex flex-col overflow-hidden text-[#000000] dark:text-[#fffef7]">
        <div className="relative flex flex-col flex-1" style={{ padding: "0 var(--hero-edge)" }}>
          <h1 className="sr-only">Find a villa by architectural taste</h1>
          {/* The Taste Quiz, in the hero, after Soho House's opening: a framed photograph, one serif line, a few white pills.
              Writing it instead is the white field under them. */}
          <HeroQuiz searching={panelOpen}>
          <form
            ref={formRef}
            data-hero-search
            onSubmit={handleSubmit}
            className={cn(
              "relative flex min-h-11 w-full animate-fade-in cursor-text items-end gap-2 rounded-3xl border bg-white py-1 pl-4 pr-1 text-black transition-colors duration-base",
              // One line high it is a pill; as the text wraps its corners stay as they were (24px), clear of the words,
              // and the buttons keep to the last line, as in any message field.
              // White in both themes (it lies on a photograph), a hairline that darkens when it is open.
              panelOpen ? "border-black" : "border-black/15 hover:border-black/40"
            )}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              searchRef.current?.focus({ preventScroll: true });
              setSearchOpen(true);
            }}
            style={{ animationDelay: "0.1s", containerType: "inline-size" }}
          >
            <div
              className={cn("relative font-light min-w-0 flex-1 !text-[14px] max-lg:!text-[16px] !font-normal !tracking-normal", query ? "mb-0.5" : "!h-6 self-center")}
              // Sized for the longest prompt; a long line written in shrinks with its length, then wraps. (On phones the
              // pill's own 16px text, which is also what keeps iOS from zooming in on focus.)
              style={lineStyle(Math.max(longestPrompt, query.length + 6))}
            >
              <div className={cn("flex justify-start", query ? "items-end" : "absolute inset-0 items-center")}>
                {/* Empty: the line spans the width. Typing: it shrinks to the text (wrapping when long), the buttons right after
                    it. On phones the text takes the full width, kept clear of the × in its corner; the keyboard's Search key
                    and "Show N villas" (pinned to the bottom of the screen) do the searching. */}
                <span className={`relative inline-grid min-w-0 ${query ? "flex-1 self-center py-1" : "w-full"}`}>
                  {/* An invisible copy of the text sizes the field, so it grows a line at a time as the text wraps,
                      up to four; a longer text scrolls inside it. */}
                  <span aria-hidden="true" className="invisible col-start-1 row-start-1 max-h-[4.6em] overflow-hidden whitespace-pre-wrap pr-[0.08em] text-left [overflow-wrap:anywhere]" style={{ lineHeight: 1.15 }}>
                    {query || " "}
                  </span>
                  <textarea
                    ref={searchRef}
                    rows={1}
                    maxLength={MAX_LINE}
                    value={query}
                    onChange={(e) => {
                      // One line: a pasted line break becomes a space.
                      setQuery(e.target.value.replace(/[\r\n]+/g, " "));
                      setSearchOpen(true);
                    }}
                    onFocus={() => {
                      setSearchOpen(true);
                      setLineFocused(true);
                    }}
                    onBlur={() => setLineFocused(false)}
                    onKeyDown={handleSearchKeys}
                    role="combobox"
                    aria-expanded={panelOpen}
                    aria-controls="hero-search-panel"
                    aria-autocomplete="list"
                    aria-activedescendant={panelOpen && active >= 0 ? `hero-opt-${active}` : undefined}
                    aria-label="Find a villa by architectural taste. Describe the stay you're looking for"
                    enterKeyHint="search"
                    autoComplete="off"
                    className="col-start-1 row-start-1 no-scrollbar block max-h-[4.6em] w-full resize-none overflow-y-auto overflow-x-hidden border-0 bg-transparent p-0 pr-[0.08em] text-left outline-none text-[#000000] [overflow-wrap:anywhere] cursor-text"
                    style={{ font: "inherit", letterSpacing: "inherit", lineHeight: 1.15, caretColor: query ? undefined : "transparent" }}
                  />
                </span>
                {query && (
                  <button
                    type="submit"
                    aria-label="Search villas"
                    className="shrink-0 ml-[0.2em] flex items-center justify-center bg-[#000000] text-[#fffef7] hover:opacity-80 transition-opacity hidden"
                    style={{ width: "0.9em", height: "0.9em" }}
                  >
                    <ArrowRight style={{ width: "0.4em", height: "0.4em" }} />
                  </button>
                )}
                {query && (
                  // Phones: in the line's top-right corner, as in any search field, with a thumb-sized (44px) target.
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear the search"
                    className="shrink-0 flex items-center justify-center text-black/60 hover:text-[#000000] transition-colors animate-fade-in ml-1 !size-8 [&>svg]:!size-[18px]"
                    style={{ width: "0.9em", height: "0.9em" }}
                  >
                    <X style={{ width: "0.45em", height: "0.45em" }} strokeWidth={1.5} />
                  </button>
                )}
              </div>
              {!query && (
                <div
                  aria-hidden="true"
                  onClick={() => searchRef.current?.focus({ preventScroll: true })}
                  className="pointer-events-none absolute inset-0 flex items-center justify-start overflow-hidden text-[#767676]"
                >
                  {panelOpen ? (
                    <span
                      className={cn(
                        "block truncate italic transition-all duration-300",
                        wordPhase === "out" && "-translate-y-1.5 opacity-0",
                        wordPhase === "pre" && "translate-y-1.5 opacity-0 transition-none",
                        wordPhase === "in" && "translate-y-0 opacity-100"
                      )}
                    >
                      {examplePrompts[wordIndex % examplePrompts.length]}
                    </span>
                  ) : (
                    <span className="whitespace-nowrap italic">Or just describe it…</span>
                  )}
                </div>
              )}
            </div>
            {/* Phones: with the search open and nothing written, the field's X closes it. */}
            {panelOpen && !query && (
              <button type="button" onClick={clearSearch} aria-label="Close search" className="mb-0.5 flex size-8 shrink-0 items-center justify-center text-black/60">
                <X className="size-5" strokeWidth={1.5} />
              </button>
            )}
            {/* Phones: saying it instead lives in the pill, where Unsplash keeps its visual search. */}
            {speech.supported && (
              <button
                type="button"
                // Pressing it keeps the line's focus (and its panel) where they are.
                onMouseDown={(e) => e.preventDefault()}
                onClick={toggleSpeech}
                aria-pressed={speech.listening}
                aria-label={speech.listening ? "Stop listening" : "Say it instead"}
                className={cn(
                  "relative mb-0.5 flex size-8 shrink-0 items-center justify-center rounded-pill transition-colors",
                  speech.listening ? "bg-[#000000] text-[#fffef7]" : "text-black/60"
                )}
              >
                {speech.listening && <span aria-hidden className="absolute inset-0 rounded-full bg-current opacity-30 motion-safe:animate-ping" />}
                {speech.listening ? <Square className="relative size-3.5 fill-current" /> : <Mic className="size-5" strokeWidth={1.5} />}
              </button>
            )}
            <button
              type="submit"
              aria-label="Search villas"
              disabled={!query.trim()}
              className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-black text-white transition-opacity duration-fast hover:opacity-80 disabled:opacity-40"
            >
              <ArrowRight className="size-4" strokeWidth={1.5} />
            </button>
            {/* A hairline draws out under the line while it is being written in. */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-x-0 mx-auto block h-px hidden max-w-[min(100%,48rem)] origin-center bg-ink/20 transition-transform duration-slow ease-ds-out",
                panelOpen ? "scale-x-100" : "scale-x-0"
              )}
              style={{ bottom: `calc(-1 * ${hairlineOffset})` }}
            />
            {/* Handwritten hints under the empty line; they step away once it is touched. */}
            <div className="hidden">
              <HeroNotes show={!query && !panelOpen} />
            </div>
          </form>
          {panelOpen && query.length >= WARN_AT && (
            <p aria-live="polite" className="mt-2 pr-4 text-right text-caption tabular-nums text-ink-soft">
              {MAX_LINE - query.length === 0 ? "That's the longest a search can be" : `${MAX_LINE - query.length} letters left`}
            </p>
          )}
          </HeroQuiz>

          {/* The other way in: saying it, under the line's hairline. Shown until the villas take the screen, and
              always while listening. */}
          {/* On phones the pill's own microphone says it; this one only returns while it is listening, to say so. */}
          <div className={cn(!speech.listening && !speech.problem && "hidden")}>
            <HeroVoice show={speech.supported && (speech.listening || !!speech.problem || !replaced)} listening={speech.listening} problem={speech.problem} onToggle={toggleSpeech} />
          </div>

          <HeroSearchPanel
            open={panelOpen}
            query={query}
            search={search}
            active={active}
            onHover={setActive}
            onPick={pick}
            onSubmit={runSearch}
            top={
              query.trim() ? undefined : (
                <HeroSuggestions
                  recent={recent}
                  onClearRecent={() => {
                    clearRecentSearches();
                    setRecent([]);
                  }}
                  onLine={(line) => {
                    setQuery(line);
                    // On a touch screen a tapped choice puts the keyboard away, so the results are in view.
                    if (touch) closeKeyboard();
                    else searchRef.current?.focus({ preventScroll: true });
                  }}
                />
              )
            }
            // Spans the page under the line, with no box: opening it pushes the vibe row down.
            style={{
              marginTop: panelOpen ? "var(--hero-panel-gap)" : 0,
              // Searching, the results keep to this screen (scrolling inside) rather than running down the page.
              // It runs to the bottom edge of the screen, so the villas carry on past it rather than stopping at a line.
              // (A touch screen: no limit, the results run down the page and the page scrolls.)
              maxHeight: !touch && searching && lineBottom ? `max(240px, calc(var(--seen-bottom, 100svh) - ${lineBottom}px - var(--hero-panel-gap)))` : undefined,
            }}
          />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
