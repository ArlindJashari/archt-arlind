import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Mic, Search, Square, X } from "lucide-react";
import { feelings, type Feeling } from "@/data/villas";
import { photos, type PhotoId } from "@/data/taste/imagery";
import { feelingName } from "@/components/VillaFilterFields";
import { collectionsHref } from "@/lib/search";
import { cn } from "@/design-system";
import { HeroSearchPanel, useHeroSearch, type SearchOption } from "./HeroSearch";
import { HeroSuggestions } from "./HeroSuggestions";
import { clearRecentSearches, recentSearches, rememberSearch } from "@/lib/recent";
import { touchScreen } from "@/lib/touch";
import { HeroNotes } from "@/components/home/HeroNotes";
import { HeroVoice } from "./HeroVoice";
import { HeroFeed } from "./HeroFeed";
import { useSpeech } from "./useSpeech";
import { hairlineOffset, lineStyle, longestPrompt, promptPrefix, promptWords } from "@/components/search/line";

// Every size in the hero is expressed in "reference pixels": the layout was drawn on a 744x544 board,
// and --u is the length of one of those pixels, scaled to whichever viewport side is the limiting one.
const u = (n: number) => `calc(${n} * var(--u))`;
// Small copy never drops below a readable size, whatever the scale (12px: comfortable on a phone).
const text = (n: number) => `max(12px, ${u(n)})`;

// The vibe row shows the feelings, each through a mood photograph.
const feelingPhoto: Record<Feeling, PhotoId> = {
  disconnect: "desertNight",
  inspired: "poolsideLounge",
  celebrate: "lanternSupper",
  nature: "safariTent",
  family: "familyArrival",
  privacy: "rockPool",
};


const tasteCardSizes: [number, number][] = [
  [126, 146],
  [185, 165],
  [158, 204],
  [168, 138],
];

// The longest line the search takes. Real searches run to about 150 letters ("a quiet week with my wife and
// our two kids in Italy in August, with a pool and a chef, under 20k"); this leaves room past that, while a
// pasted page cannot take over the hero. Near the end, the letters left are shown.
const MAX_LINE = 240;
const WARN_AT = MAX_LINE - 40;

// Phones follow Unsplash's mobile layout (a plain header, a pill search, tabs and a feed, a drop-down menu). These
// measures differ there; everything else in the hero reads them, so wide screens keep the board-scaled values.
const heroMeasures =
  "[--hero-top:var(--ds-nav-h)] [--hero-edge:calc(36*var(--u))] [--hero-line-mt:calc(40*var(--u))] [--hero-panel-gap:8px] " +
  "max-sm:[--hero-edge:16px] max-sm:[--hero-line-mt:8px] max-sm:[--hero-panel-gap:12px]";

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
  const landingAway = replaced || (phone && searchOpen);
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
  // Where the line ends on the page, so the results can be held to the rest of the screen.
  const [lineBottom, setLineBottom] = useState(0);
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const measure = () => setLineBottom(form.getBoundingClientRect().bottom + window.scrollY);
    const ro = new ResizeObserver(measure);
    ro.observe(form);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // The vibe row under the line; searching, it steps aside for the villas that fit (shown by the panel).
  const vibesRef = useRef<HTMLDivElement>(null);
  const [vibesHeight, setVibesHeight] = useState(0);
  useEffect(() => {
    const el = vibesRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVibesHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // While searching the page holds still: no scrolling on past the hero (the results scroll inside their panel).
  useEffect(() => {
    if (!searching) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    // Other floating buttons (the concierge) step aside on phones, where "Show N villas" takes the bottom edge.
    root.dataset.heroSearching = "";
    // Only the results scroll, and the vibe row sideways (a vertical turn of the wheel over it would otherwise reach
    // the smooth scroll and carry the page down to the sections below).
    const hold = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.closest?.("#hero-search-panel [role=listbox]")) return;
      if (target.closest?.("[data-hero-vibes]") && (!(e instanceof WheelEvent) || Math.abs(e.deltaX) > Math.abs(e.deltaY))) return;
      e.preventDefault();
      e.stopPropagation();
    };
    // And whatever else would move the page (the smooth scroll finishing a glide, a focus, the phone's keyboard)
    // is put back: the page stays exactly where the search began.
    const y = window.scrollY;
    const pin = () => {
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    };
    document.addEventListener("wheel", hold, { capture: true, passive: false });
    document.addEventListener("touchmove", hold, { capture: true, passive: false });
    window.addEventListener("scroll", pin);
    return () => {
      root.style.overflow = before;
      delete root.dataset.heroSearching;
      document.removeEventListener("wheel", hold, { capture: true });
      document.removeEventListener("touchmove", hold, { capture: true });
      window.removeEventListener("scroll", pin);
    };
  }, [searching]);

  // The on-screen keyboard. While the line has focus on a touch screen the keyboard is up: its Search key is the
  // way to search, so the pinned "Show N villas" steps aside (it would sit behind the keyboard). The bottom of
  // what can be seen is tracked too, so the results end at the top of the keyboard rather than behind it.
  const [lineFocused, setLineFocused] = useState(false);
  useEffect(() => {
    if (!lineFocused || !touchScreen()) return;
    const root = document.documentElement;
    root.dataset.keyboard = "";
    return () => {
      delete root.dataset.keyboard;
    };
  }, [lineFocused]);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv || !searching) return;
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
  }, [searching]);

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
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-hero-search], #hero-search-panel")) setSearchOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [searchOpen]);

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

  const vibeCards = useMemo(
    () =>
      feelings.map((f, i) => {
        const photo: { src: string; pos?: string } = photos[feelingPhoto[f.id]];
        return { id: f.id, name: feelingName(f.id), image: photo.src, pos: photo.pos, size: tasteCardSizes[i % tasteCardSizes.length] };
      }),
    []
  );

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
          {/* Phones: this top piece (header, title and field) takes 40% of the screen; it gives way once searching. */}
          <div className={cn("flex flex-col", !panelOpen && "max-sm:min-h-[calc(40svh-var(--hero-top))] max-sm:justify-center max-sm:pb-2")}>
          {/* The line as it always read, large and in serif, above the field. It is a title, not a field. On phones it wraps and sits left, and goes once the field is open. */}
          <div
            aria-hidden="true"
            onClick={() => searchRef.current?.focus({ preventScroll: true })}
            className={cn("animate-fade-in cursor-text text-center font-serif font-light text-[#b7b1ab] dark:text-[#6f6a65] max-sm:text-left", panelOpen && "max-sm:hidden")}
            style={{ marginTop: phone ? 0 : "var(--hero-line-mt)", containerType: "inline-size" }}
          >
            <div style={phone ? { fontSize: "clamp(28px, 9.4cqw, 42px)", lineHeight: 1.1, letterSpacing: "-0.03em" } : lineStyle(longestPrompt)}>
              <span className="sm:whitespace-nowrap max-sm:text-balance" style={{ lineHeight: phone ? 1.1 : 1.05 }}>
                {promptPrefix}{" "}
                <span className="inline-grid align-baseline text-left">
                  {promptWords.map(({ word }) => (
                    <span key={word} className="invisible col-start-1 row-start-1">
                      {word}
                    </span>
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
            </div>
          </div>
          <form
            ref={formRef}
            data-hero-search
            onSubmit={handleSubmit}
            className={cn(
              "relative mx-auto w-full animate-fade-in cursor-text max-sm:!mt-4 sm:!mt-[calc(28*var(--u))] sm:max-w-3xl flex min-h-11 items-center gap-2 px-3 py-1.5 transition-[background-color,box-shadow] duration-base",
              // Open, Unsplash's field turns from grey to clear with a ring around it.
              panelOpen ? "bg-transparent ring-1 ring-[#000000]/80 dark:ring-[#fffef7]/80" : "bg-[#000000]/[0.07] dark:bg-[#fffef7]/10"
            )}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              searchRef.current?.focus({ preventScroll: true });
              setSearchOpen(true);
            }}
            style={{ marginTop: "var(--hero-line-mt)", animationDelay: "0.1s", containerType: "inline-size" }}
          >
            {/* Phones: the line is Unsplash's search pill, a magnifier first. */}
            <Search aria-hidden className="size-5 shrink-0 text-ink-soft" strokeWidth={2} />
            <div
              className={cn("relative font-light min-w-0 flex-1 !text-[16px] !font-normal !tracking-normal", !query ? "!h-6" : "")}
              // Sized for the longest prompt; a long line written in shrinks with its length, then wraps. (On phones the
              // pill's own 16px text, which is also what keeps iOS from zooming in on focus.)
              style={lineStyle(Math.max(longestPrompt, query.length + 6))}
            >
              <div className={cn("flex justify-start", query ? "items-center" : "absolute inset-0 items-center")}>
                {/* Empty: the line spans the width. Typing: it shrinks to the text (wrapping when long), the buttons right after
                    it. On phones the text takes the full width, kept clear of the × in its corner; the keyboard's Search key
                    and "Show N villas" (pinned to the bottom of the screen) do the searching. */}
                <span className={`relative inline-grid min-w-0 ${query ? "min-w-0 flex-1" : "w-full"}`}>
                  {/* An invisible copy of the text sizes the field, so it grows a line at a time as the text wraps. */}
                  <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre-wrap pr-[0.08em] text-left [overflow-wrap:anywhere]" style={{ lineHeight: 1.15 }}>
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
                    className="col-start-1 row-start-1 block w-full resize-none overflow-hidden border-0 bg-transparent p-0 pr-[0.08em] text-left outline-none text-[#000000] dark:text-[#fffef7] [overflow-wrap:anywhere] cursor-text"
                    style={{ font: "inherit", letterSpacing: "inherit", lineHeight: 1.15, caretColor: query ? undefined : "transparent" }}
                  />
                </span>
                {query && (
                  <button
                    type="submit"
                    aria-label="Search villas"
                    className="shrink-0 ml-[0.2em] flex items-center justify-center bg-[#000000] text-[#fffef7] dark:bg-[#fffef7] dark:text-[#000000] hover:opacity-80 transition-opacity hidden"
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
                    className="shrink-0 flex items-center justify-center text-ink-soft hover:text-[#000000] dark:hover:text-[#fffef7] transition-colors animate-fade-in ml-1 !size-8 [&>svg]:!size-[18px]"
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
                  className="pointer-events-none absolute inset-0 flex items-center justify-start text-[#b7b1ab] dark:text-[#6f6a65] text-[#767676] dark:text-[#9a948e]"
                >
                  <span className="whitespace-nowrap">
                    <span className="sm:hidden">Describe your stay</span>
                    <span className="max-sm:hidden">Describe the stay you're looking for</span>
                  </span>
                </div>
              )}
            </div>
            {/* Phones: with the search open and nothing written, the field's X closes it. */}
            {panelOpen && !query && (
              <button type="button" onClick={clearSearch} aria-label="Close search" className="-mr-1 flex size-9 shrink-0 items-center justify-center text-ink-soft">
                <X className="size-5" strokeWidth={2} />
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
                  "relative -mr-1 flex size-9 shrink-0 items-center justify-center transition-colors",
                  speech.listening ? "bg-[#000000] text-[#fffef7] dark:bg-[#fffef7] dark:text-[#000000]" : "text-ink-soft"
                )}
              >
                {speech.listening && <span aria-hidden className="absolute inset-0 rounded-full bg-current opacity-30 motion-safe:animate-ping" />}
                {speech.listening ? <Square className="relative size-3.5 fill-current" /> : <Mic className="size-5" strokeWidth={2} />}
              </button>
            )}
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
            {query.length >= WARN_AT && (
              <span
                aria-live="polite"
                className="pointer-events-none absolute right-0 animate-fade-in text-ink-soft tabular-nums"
                style={{ bottom: `calc(-1 * ${hairlineOffset} - 1.6em)`, fontSize: text(6.5) }}
              >
                {MAX_LINE - query.length === 0 ? "That's the longest a search can be" : `${MAX_LINE - query.length} letters left`}
              </span>
            )}
          </form>
          </div>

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
                    // On a touch screen a tapped choice leaves the keyboard down, so the results are in view.
                    if (!touchScreen()) searchRef.current?.focus({ preventScroll: true });
                  }}
                />
              )
            }
            // Spans the page under the line, with no box: opening it pushes the vibe row down.
            style={{
              marginTop: panelOpen ? "var(--hero-panel-gap)" : 0,
              // Searching, the results keep to this screen (scrolling inside) rather than running down the page.
              // It runs to the bottom edge of the screen, so the villas carry on past it rather than stopping at a line.
              // (the bottom of what can be seen: above the on-screen keyboard while it is up)
              maxHeight: searching && lineBottom ? `max(240px, calc(var(--seen-bottom, 100svh) - ${lineBottom}px - ${u(28)}))` : undefined,
            }}
          />

          <div className="flex flex-1 flex-col">
          {/* The vibe row. It folds away only once the villas that fit are there to take its place. */}
          <div
            data-hero-vibes
            aria-hidden={landingAway}
            {...{ inert: landingAway ? "" : undefined }}
            className="grid max-lg:-mx-[var(--hero-edge)] transition-[grid-template-rows,opacity] duration-slow ease-ds-out"
            style={{ gridTemplateRows: landingAway ? "0fr" : "1fr", opacity: landingAway ? 0 : 1 }}
          >
          <div ref={vibesRef} className="min-h-0 overflow-hidden">
          {/* Phones and tablets: a carousel of the feelings, in place of the row of cards below. */}
          <div className="lg:hidden" style={{ marginTop: 8 }}>
            <HeroFeed vibes={vibeCards} />
          </div>
          <div className="no-scrollbar flex items-start overflow-x-auto max-lg:hidden" style={{ marginTop: u(27), marginInline: `calc(-1 * ${u(36)})`, padding: `0 ${u(36)}`, gap: u(8) }}>
            {vibeCards.slice(0, 5).map((t, i) => (
              <Link
                key={t.id}
                to={`/collections?feeling=${t.id}`}
                className="group min-w-0 basis-0 animate-fade-in opacity-0"
                style={{ flexGrow: t.size[0], animationDelay: `${0.35 + i * 0.06}s` }}
              >
                <div className="overflow-hidden bg-[#f0eeeb] dark:bg-[#1a1a1a]" style={{ aspectRatio: `${t.size[0]} / ${t.size[1]}` }}>
                  <img src={t.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" style={{ objectPosition: t.pos }} loading={i < 5 ? "eager" : "lazy"} />
                </div>
                <p className="font-semibold truncate" style={{ marginTop: u(6), fontSize: text(7.5), lineHeight: 1.45 }}>
                  {t.name}
                </p>
              </Link>
            ))}
          </div>
          </div>
          </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
