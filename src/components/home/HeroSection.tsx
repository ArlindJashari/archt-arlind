import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { feelings, type Feeling } from "@/data/villas";
import { photos, type PhotoId } from "@/data/taste/imagery";
import { feelingName } from "@/components/VillaFilterFields";
import { collectionsHref } from "@/lib/search";
import { navLinks } from "@/lib/nav";
import { subscribe } from "@/lib/subscribe";
import { cn } from "@/design-system";
import { HeroSearchPanel, useHeroSearch, type SearchOption } from "./HeroSearch";
import { HeroComposer, composedParts } from "./HeroComposer";
import { recentSearches, rememberSearch } from "@/lib/recent";
import { touchScreen } from "@/lib/touch";

// The line always reads "Today my soul is longing to ___": only the last word changes.
const promptPrefix = "Today my soul is longing to";
const promptWords: { word: string; feeling: Feeling }[] = [
  { word: "disappear", feeling: "disconnect" },
  { word: "disconnect", feeling: "disconnect" },
  { word: "unwind", feeling: "disconnect" },
  { word: "breathe", feeling: "nature" },
  { word: "wander", feeling: "nature" },
  { word: "reconnect", feeling: "nature" },
  { word: "heal", feeling: "privacy" },
  { word: "daydream", feeling: "inspired" },
  { word: "celebrate", feeling: "celebrate" },
  { word: "rest", feeling: "privacy" },
];

// Every size in the hero is expressed in "reference pixels": the layout was drawn on a 744x544 board,
// and --u is the length of one of those pixels, scaled to whichever viewport side is the limiting one.
const u = (n: number) => `calc(${n} * var(--u))`;
// Small copy never drops below a readable size, whatever the scale.
const text = (n: number) => `max(10px, ${u(n)})`;

// The vibe row shows the feelings, each through a mood photograph.
const feelingPhoto: Record<Feeling, PhotoId> = {
  disconnect: "desertNight",
  inspired: "gardenLounge",
  celebrate: "rivieraPool",
  nature: "safariTent",
  family: "earthCourtyard",
  privacy: "rockPool",
};

const tasteCardSizes: [number, number][] = [
  [126, 146],
  [185, 165],
  [158, 204],
  [168, 138],
];

const footerLinks = [
  { to: "/quiz", label: "/ Take the taste quiz" },
  { to: "/collections", label: "Collections" },
  { to: "/concierge", label: "Concierge" },
  { to: "/philosophy", label: "Our Philosophy" },
];

const longestPrompt = promptPrefix.length + 1 + Math.max(...promptWords.map((p) => p.word.length));
// The longest line the search takes. Real searches run to about 150 letters ("a quiet week with my wife and
// our two kids in Italy in August, with a pool and a chef, under 20k"); this leaves room past that, while a
// pasted page cannot take over the hero. Near the end, the letters left are shown.
const MAX_LINE = 240;
const WARN_AT = MAX_LINE - 40;

const heroVars = {
  "--u": "max(0.95px, min(calc(100vw / 744), calc(100svh / 544)))",
} as CSSProperties;

const HeroSection = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // ?q=… arrives with a search already written (a shared or campaign link): the line is filled and the panel opens.
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [wordIndex, setWordIndex] = useState(0);
  // out: fading up and away, pre: parked below (no transition), in: settled in place.
  const [wordPhase, setWordPhase] = useState<"in" | "out" | "pre">("in");
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [subState, setSubState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const searchRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // The search panel: open while the line has focus; `active` is the suggestion picked with the arrow keys.
  const [searchOpen, setSearchOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const search = useHeroSearch(query);
  // For the guest who would rather not type: an empty line, or one built by tapping, shows the composer.
  const composing = composedParts(query) !== null;
  const [recent, setRecent] = useState<string[]>([]);
  // While the composer is still asking, the results wait.
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (searchOpen) setRecent(recentSearches());
  }, [searchOpen]);
  // The panel shows while the line has focus and there is something to show: the composer, or what is typed.
  const panelOpen = searchOpen && (composing || search.visible);
  // Searching (words typed, or the composer's questions answered): the landing below steps aside and the
  // results fill this screen. While the composer is still asking, the vibe row stays under it.
  const searching = panelOpen && (!composing || (!asking && search.understood));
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
    const hold = (e: Event) => {
      if (!(e.target as HTMLElement).closest?.("#hero-search-panel [role=listbox], [data-hero-vibes]")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener("wheel", hold, { capture: true, passive: false });
    document.addEventListener("touchmove", hold, { capture: true, passive: false });
    return () => {
      root.style.overflow = before;
      delete root.dataset.heroSearching;
      document.removeEventListener("wheel", hold, { capture: true });
      document.removeEventListener("touchmove", hold, { capture: true });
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
    if (!searchParams.get("q")) return;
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
      searchRef.current?.focus();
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

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) {
      setSubState("done");
      return;
    }
    setSubState("loading");
    try {
      await subscribe(email.trim(), "home-hero");
      setSubState("done");
      setEmail("");
    } catch {
      setSubState("error");
    }
  };

  return (
    <section
      className="flex bg-[#f1ece6] dark:bg-[#1b1917]"
      style={{
        ...heroVars,
        minHeight: "max(100svh, calc(544 * var(--u)))",
        // Searching, no bottom margin: the results run off the screen's edge.
        padding: `${u(27)} 0 ${searching ? "0px" : u(23)}`,
      }}
    >
      <div
        className="relative flex-1 flex flex-col overflow-hidden text-[#1d1b19] dark:text-[#f1ece6]">
        <header className="flex items-center justify-between relative z-20" style={{ height: `max(56px, ${u(56)})`, padding: `0 ${u(38)}` }}>
          <Link to="/" aria-label="archtaste home" className="flex items-center gap-2">
            <svg viewBox="0 0 14 20" aria-hidden="true" style={{ height: `max(18px, ${u(20)})` }} className="w-auto fill-current">
              <path d="M7 0C3.1 0 0 3 0 6.8c0 2.2 1 4 2.6 5.3L3.4 20h7.2l.8-7.9C13 10.800 14 9 14 6.8 14 3 10.900 0 7 0Z" />
              <path d="M7 5.200c-1.500 0-2.600 1-2.600 2.300S5.500 9.800 7 9.800s2.600-1 2.600-2.300S8.500 5.200 7 5.200Z" className="fill-[#f1ece6] dark:fill-[#1b1917]" />
            </svg>
            <span className="font-semibold tracking-tight" style={{ fontSize: text(9) }}>
              archtaste
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex flex-col justify-center gap-[0.28em] p-2 -mr-2"
            style={{ fontSize: `max(14px, ${u(16)})` }}
          >
            {menuOpen ? (
              <span className="block relative w-[0.8em] h-[0.8em] before:absolute before:inset-x-0 before:top-1/2 before:h-[1.5px] before:bg-current before:rotate-45 after:absolute after:inset-x-0 after:top-1/2 after:h-[1.5px] after:bg-current after:-rotate-45" />
            ) : (
              <>
                <span className="block w-[0.8em] h-[1.5px] bg-current" />
                <span className="block w-[0.8em] h-[1.5px] bg-current" />
                <span className="block w-[0.8em] h-[1.5px] bg-current" />
              </>
            )}
          </button>
        </header>

        {menuOpen && (
          <div className="absolute inset-0 z-10 flex flex-col justify-center bg-[#f1ece6] dark:bg-[#1b1917] animate-fade-in" style={{ padding: `0 ${u(36)}` }}>
            <nav className="flex flex-col" style={{ gap: u(8) }}>
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMenuOpen(false)}
                  className="font-light tracking-[-0.03em] text-[#1d1b19]/40 dark:text-[#f1ece6]/40 hover:text-[#1d1b19] dark:hover:text-[#f1ece6] transition-colors"
                  style={{ fontSize: `max(28px, ${u(34)})`, lineHeight: 1.1 }}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="absolute" style={{ bottom: u(16), left: u(30) }}>
              <ThemeToggle />
            </div>
          </div>
        )}

        <div className="relative flex flex-col flex-1" style={{ padding: `0 ${u(36)}` }}>
          <h1 className="sr-only">Find a villa by architectural taste</h1>
          <form
            ref={formRef}
            data-hero-search
            onSubmit={handleSubmit}
            className="relative animate-fade-in cursor-text"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              searchRef.current?.focus();
              setSearchOpen(true);
            }}
            style={{ marginTop: u(24), animationDelay: "0.1s", containerType: "inline-size" }}
          >
            <div
              className={cn("relative font-light", !query && "h-[2.2em] sm:h-[1em]")}
              style={{
                // Desktop: the viewport scale, capped so the longest line fits on one line. Phones wrap instead.
                // A long line written in shrinks with its length (to the floor: 26px, 20px on phones), then wraps
                // onto more lines, so all of it stays in view.
                fontSize: `max(var(--line-floor), min(${u(34)}, calc(100cqw / ${(Math.max(longestPrompt, query.length + 6) * 0.45).toFixed(1)})))`,
                lineHeight: 1,
                letterSpacing: "-0.035em",
                ["--line-floor" as string]: "clamp(20px, 4cqw, 26px)",
              }}
            >
              <div className={cn("flex justify-center", query ? "items-center" : "absolute inset-0 items-start sm:items-center")}>
                {/* Empty: the line spans the width. Typing: it shrinks to the text (wrapping when long), the buttons right after
                    it. On phones the text takes the full width, kept clear of the × in its corner; the keyboard's Search key
                    and "Show N villas" (pinned to the bottom of the screen) do the searching. */}
                <span className={`relative inline-grid min-w-0 ${query ? "max-w-[calc(100%-2.2em)] max-sm:max-w-full max-sm:px-10" : "w-full"}`}>
                  {/* An invisible copy of the text sizes the field, so it grows a line at a time as the text wraps. */}
                  <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre-wrap pr-[0.08em] text-center [overflow-wrap:anywhere]" style={{ lineHeight: 1.15 }}>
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
                    className="col-start-1 row-start-1 block w-full resize-none overflow-hidden border-0 bg-transparent p-0 pr-[0.08em] text-center outline-none text-[#1d1b19] dark:text-[#f1ece6] [overflow-wrap:anywhere] cursor-text"
                    style={{ font: "inherit", letterSpacing: "inherit", lineHeight: 1.15, caretColor: query ? undefined : "transparent" }}
                  />
                </span>
                {query && (
                  <button
                    type="submit"
                    aria-label="Search villas"
                    className="shrink-0 ml-[0.2em] flex items-center justify-center rounded-full bg-[#1d1b19] text-[#f1ece6] dark:bg-[#f1ece6] dark:text-[#1d1b19] hover:opacity-80 transition-opacity max-sm:hidden"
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
                    className="shrink-0 ml-[0.1em] flex items-center justify-center rounded-full text-[#8f8983] hover:text-[#1d1b19] dark:hover:text-[#f1ece6] transition-colors animate-fade-in max-sm:absolute max-sm:-right-2 max-sm:-top-2.5 max-sm:ml-0 max-sm:!size-11 max-sm:[&>svg]:!size-[18px]"
                    style={{ width: "0.9em", height: "0.9em" }}
                  >
                    <X style={{ width: "0.45em", height: "0.45em" }} strokeWidth={1.5} />
                  </button>
                )}
              </div>
              {!query && (
                <div
                  aria-hidden="true"
                  onClick={() => searchRef.current?.focus()}
                  className="pointer-events-none absolute inset-0 flex items-start sm:items-center justify-center text-[#b7b1ab] dark:text-[#6f6a65]"
                >
                  <span className="text-center sm:whitespace-nowrap" style={{ lineHeight: 1.05 }}>
                    <span
                      className="caret-blink inline-block bg-[#2a2724] dark:bg-[#f1ece6] align-[-0.1em]"
                      style={{ width: "max(1.5px, 0.045em)", height: "0.95em", marginRight: "0.06em" }}
                    />
                    {promptPrefix}{" "}
                    {/* Every word is stacked in one grid cell so the slot is always as wide as the widest word: the line never shifts. */}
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
              )}
            </div>
            {/* A hairline draws out under the line while it is being written in. */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-x-0 mx-auto block h-px max-w-[min(100%,48rem)] origin-center bg-ink/20 transition-transform duration-slow ease-ds-out",
                panelOpen ? "scale-x-100" : "scale-x-0"
              )}
              style={{ bottom: `calc(-1 * ${u(10)})` }}
            />
            {query.length >= WARN_AT && (
              <span
                aria-live="polite"
                className="pointer-events-none absolute right-0 animate-fade-in text-[#8f8983] tabular-nums"
                style={{ bottom: `calc(-1 * ${u(10)} - 1.6em)`, fontSize: text(6.5) }}
              >
                {MAX_LINE - query.length === 0 ? "That's the longest a search can be" : `${MAX_LINE - query.length} letters left`}
              </span>
            )}
          </form>

          <HeroSearchPanel
            open={panelOpen}
            query={query}
            search={search}
            active={active}
            onHover={setActive}
            onPick={pick}
            onSubmit={runSearch}
            quiet={composing && asking}
            top={
              composing ? (
                <HeroComposer
                  query={query}
                  recent={recent}
                  onAsking={setAsking}
                  onLine={(line) => {
                    setQuery(line);
                    // On a touch screen a tapped answer leaves the keyboard down, so the next question is in view.
                    if (!touchScreen()) searchRef.current?.focus();
                  }}
                />
              ) : undefined
            }
            // Spans the page under the line, with no box: opening it pushes the vibe row and links down.
            style={{
              marginTop: panelOpen ? u(28) : 0,
              // Searching, the results keep to this screen (scrolling inside) rather than running down the page.
              // It runs to the bottom edge of the screen, so the villas carry on past it rather than stopping at a line.
              // (the bottom of what can be seen: above the on-screen keyboard while it is up)
              maxHeight: searching && lineBottom ? `max(240px, calc(var(--seen-bottom, 100svh) - ${lineBottom}px - ${u(28)}))` : undefined,
            }}
          />

          <div className="flex flex-1 flex-col">
          {/* The vibe row. Searching, it folds away: the villas that fit take its place. */}
          <div
            data-hero-vibes
            aria-hidden={searching}
            {...{ inert: searching ? "" : undefined }}
            className="grid transition-[grid-template-rows,opacity] duration-slow ease-ds-out"
            style={{ gridTemplateRows: searching ? "0fr" : "1fr", opacity: searching ? 0 : 1 }}
          >
          <div ref={vibesRef} className="min-h-0 overflow-hidden">
          <p className="font-semibold animate-fade-in" style={{ marginTop: u(27), fontSize: text(8), lineHeight: 1.2, animationDelay: "0.25s" }}>
            Showcasing the vibe
          </p>

          <div className="no-scrollbar flex items-start overflow-x-auto" style={{ marginTop: u(12), marginInline: `calc(-1 * ${u(36)})`, padding: `0 ${u(36)}`, gap: u(8) }}>
            {vibeCards.map((t, i) => (
              <Link
                key={t.id}
                to={`/collections?feeling=${t.id}`}
                className="group shrink-0 animate-fade-in opacity-0"
                style={{ width: `max(96px, ${u(t.size[0])})`, animationDelay: `${0.35 + i * 0.06}s` }}
              >
                <div className="overflow-hidden bg-[#e2dbd2] dark:bg-[#2b2824]" style={{ height: `max(110px, ${u(t.size[1])})`, borderRadius: `max(10px, ${u(13)})` }}>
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

          {/* Links and newsletter step aside while searching and come back when the line is cleared. */}
          <div
            aria-hidden={searching}
            {...{ inert: searching ? "" : undefined }}
            className="grid transition-[grid-template-rows,opacity,flex-grow] duration-slow ease-ds-out"
            style={{ gridTemplateRows: searching ? "0fr" : "1fr", opacity: searching ? 0 : 1, flexGrow: searching ? 0 : 1 }}
          >
          <div className="flex min-h-0 flex-col overflow-hidden">
          <div className="mt-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-8" style={{ paddingTop: u(6), paddingBottom: u(14) }}>
            <nav aria-label="Hero links" className="flex flex-col animate-fade-in opacity-0" style={{ animationDelay: "0.7s" }}>
              {footerLinks.map((l) => (
                <Link key={l.to} to={l.to} className="font-semibold hover:opacity-60 transition-opacity w-fit" style={{ fontSize: text(7.5), lineHeight: 2.07 }}>
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="sm:w-full sm:max-w-[max(280px,34%)] mr-[76px] animate-fade-in opacity-0" style={{ animationDelay: "0.8s" }}>
              <p className="text-[#8f8983] dark:text-[#8f8983]" style={{ fontSize: text(7.5), lineHeight: 1.5, marginBottom: u(10) }}>
                A curated collection of exclusive villas, selected for their design, feeling, atmosphere, and unforgettable experiences.
              </p>
              <form onSubmit={handleSubscribe} noValidate={false}>
                <label htmlFor="hero-subscribe" className="sr-only">
                  Email address
                </label>
                <div
                  className="relative flex items-center border border-[#1d1b19]/15 dark:border-[#f1ece6]/20 focus-within:border-[#1d1b19]/50 dark:focus-within:border-[#f1ece6]/60 transition-colors"
                  style={{ borderRadius: `max(10px, ${u(10)})`, paddingLeft: `max(12px, ${u(10)})`, paddingRight: u(3), height: `max(36px, ${u(26)})` }}
                >
                  <input
                    id="hero-subscribe"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (subState !== "idle") setSubState("idle");
                    }}
                    placeholder="Your email, for villas & news"
                    autoComplete="email"
                    className="flex-1 min-w-0 h-full bg-transparent outline-none placeholder:text-[#8f8983]"
                    style={{ fontSize: text(7.5) }}
                  />
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="absolute -left-[9999px] h-0 w-0 opacity-0"
                    name="website"
                  />
                  <button
                    type="submit"
                    disabled={subState === "loading"}
                    className="shrink-0 flex items-center justify-center font-semibold bg-[#1d1b19] text-[#f1ece6] dark:bg-[#f1ece6] dark:text-[#1d1b19] hover:opacity-80 disabled:opacity-50 transition-opacity"
                    style={{ height: `max(30px, ${u(20)})`, padding: `0 max(12px, ${u(9)})`, borderRadius: `max(8px, ${u(8)})`, fontSize: text(7.5) }}
                  >
                    {subState === "loading" ? "Sending…" : "Subscribe"}
                  </button>
                </div>
                <p
                  role="status"
                  aria-live="polite"
                  className={`${subState === "error" ? "text-red-600 dark:text-red-400" : "text-[#8f8983]"}`}
                  style={{ fontSize: text(6.5), lineHeight: 1.4, marginTop: u(6) }}
                >
                  {subState === "done"
                    ? "Thank you. You're on the list."
                    : subState === "error"
                      ? "Something went wrong. Please try again in a moment."
                      : "News and new villas, no spam. Unsubscribe anytime."}
                </p>
              </form>
            </div>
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
