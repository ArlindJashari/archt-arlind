import { conciergeOpen } from "@/lib/features";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronRight, LayoutGrid, Menu, MessageCircle, Mic, Search, Sparkles, Square, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { feelings, type Feeling } from "@/data/villas";
import { photos, type PhotoId } from "@/data/taste/imagery";
import { feelingName } from "@/components/VillaFilterFields";
import { collectionsHref } from "@/lib/search";
import { navLinks } from "@/lib/nav";
import { subscribe } from "@/lib/subscribe";
import { cn } from "@/design-system";
import { HeroSearchPanel, useHeroSearch, type SearchOption } from "./HeroSearch";
import { HeroSuggestions } from "./HeroSuggestions";
import { clearRecentSearches, recentSearches, rememberSearch } from "@/lib/recent";
import { touchScreen } from "@/lib/touch";
import { HeroNotes } from "@/components/home/HeroNotes";
import { HeroVoice } from "./HeroVoice";
import { HeroFeed, HeroTabs } from "./HeroFeed";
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
  inspired: "gardenLounge",
  celebrate: "tuscanDusk",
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
  ...(conciergeOpen ? [{ to: "/concierge", label: "Concierge" }] : []),
  { to: "/philosophy", label: "Our Philosophy" },
];

// The longest line the search takes. Real searches run to about 150 letters ("a quiet week with my wife and
// our two kids in Italy in August, with a pool and a chef, under 20k"); this leaves room past that, while a
// pasted page cannot take over the hero. Near the end, the letters left are shown.
const MAX_LINE = 240;
const WARN_AT = MAX_LINE - 40;

// Phones follow Unsplash's mobile layout (a plain header, a pill search, tabs and a feed, a drop-down menu). These
// measures differ there; everything else in the hero reads them, so wide screens keep the board-scaled values.
const heroMeasures =
  "[--hero-top:calc(27*var(--u))] [--hero-edge:calc(36*var(--u))] [--hero-line-mt:calc(24*var(--u))] [--hero-panel-gap:calc(28*var(--u))] " +
  "max-sm:[--hero-top:0px] max-sm:[--hero-edge:16px] max-sm:[--hero-line-mt:8px] max-sm:[--hero-panel-gap:12px]";

// The phone menu's row icons.
const menuIcons = { "/collections": LayoutGrid, "/quiz": Sparkles, "/concierge": MessageCircle, "/philosophy": BookOpen } as const;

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

  // Floating buttons (the chat) step aside while the hero's menu covers the page.
  useEffect(() => {
    if (!menuOpen) return;
    document.documentElement.dataset.menuOpen = "";
    return () => {
      delete document.documentElement.dataset.menuOpen;
    };
  }, [menuOpen]);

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
      className={cn("flex bg-[#f1ece6] dark:bg-[#1b1917]", heroMeasures)}
      style={{
        ...heroVars,
        minHeight: "max(100svh, calc(544 * var(--u)))",
        // Searching, no bottom margin: the results run off the screen's edge.
        padding: `var(--hero-top) 0 ${replaced ? "0px" : u(23)}`,
      }}
    >
      <div
        className="relative flex-1 flex flex-col overflow-hidden text-[#1d1b19] dark:text-[#f1ece6]">
        <header className="flex items-center justify-between relative z-20" style={{ height: `max(56px, ${u(56)})`, padding: "0 var(--hero-edge)" }}>
          <Link to="/" aria-label="archtaste home" className="flex min-h-11 items-center gap-2">
            <svg viewBox="0 0 14 20" aria-hidden="true" style={{ height: `max(18px, ${u(20)})` }} className="w-auto fill-current max-sm:!h-6">
              <path d="M7 0C3.1 0 0 3 0 6.8c0 2.2 1 4 2.6 5.3L3.4 20h7.2l.8-7.9C13 10.800 14 9 14 6.8 14 3 10.900 0 7 0Z" />
              <path d="M7 5.200c-1.500 0-2.600 1-2.600 2.300S5.500 9.800 7 9.800s2.600-1 2.600-2.300S8.500 5.200 7 5.200Z" className="fill-[#f1ece6] dark:fill-[#1b1917]" />
            </svg>
            <span className="font-semibold tracking-tight max-sm:!text-[17px]" style={{ fontSize: text(9) }}>
              archtaste
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="-mr-3 flex min-h-11 min-w-11 flex-col items-center justify-center gap-[0.28em]"
            style={{ fontSize: `max(14px, ${u(16)})` }}
          >
            {/* Phones: Unsplash's heavier hamburger. */}
            {menuOpen ? <X className="size-6 sm:hidden" strokeWidth={2} /> : <Menu className="size-6 sm:hidden" strokeWidth={2} />}
            {menuOpen ? (
              <span className="block relative w-[0.8em] h-[0.8em] max-sm:hidden before:absolute before:inset-x-0 before:top-1/2 before:h-[1.5px] before:bg-current before:rotate-45 after:absolute after:inset-x-0 after:top-1/2 after:h-[1.5px] after:bg-current after:-rotate-45" />
            ) : (
              <>
                <span className="block w-[0.8em] h-[1.5px] bg-current max-sm:hidden" />
                <span className="block w-[0.8em] h-[1.5px] bg-current max-sm:hidden" />
                <span className="block w-[0.8em] h-[1.5px] bg-current max-sm:hidden" />
              </>
            )}
          </button>
        </header>

        {/* Phones: a card that drops under the header with a row for every page (the press anywhere outside shuts it),
            rather than the page-wide menu below. */}
        {menuOpen && (
          <>
            <button type="button" aria-label="Close menu" tabIndex={-1} onClick={() => setMenuOpen(false)} className="absolute inset-0 z-10 cursor-default sm:hidden" />
            <div role="dialog" aria-label="Menu" className="absolute inset-x-2 top-14 z-20 animate-fade-in rounded-[14px] border border-[#1d1b19]/15 bg-[#f1ece6] shadow-float dark:border-[#f1ece6]/20 dark:bg-[#1b1917] sm:hidden">
              <ul className="py-2">
                {navLinks.map((l) => {
                  const Icon = menuIcons[l.to as keyof typeof menuIcons] ?? LayoutGrid;
                  return (
                    <li key={l.to}>
                      <Link to={l.to} onClick={() => setMenuOpen(false)} className="flex min-h-14 items-center gap-4 px-5">
                        <Icon className="size-6 shrink-0 text-ink-soft" />
                        <span className="flex-1 text-[16px] font-medium">{l.label}</span>
                        <ChevronRight className="size-5 text-ink-subtle" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center justify-between border-t border-[#1d1b19]/15 py-1 pl-5 pr-2 dark:border-[#f1ece6]/20">
                <span className="text-[14px] text-ink-soft">Appearance</span>
                <ThemeToggle />
              </div>
            </div>
          </>
        )}

        {menuOpen && (
          <div className="absolute inset-0 z-10 flex flex-col max-sm:hidden justify-center bg-[#f1ece6] dark:bg-[#1b1917] animate-fade-in" style={{ padding: "0 var(--hero-edge)" }}>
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

        <div className="relative flex flex-col flex-1" style={{ padding: "0 var(--hero-edge)" }}>
          <h1 className="sr-only">Find a villa by architectural taste</h1>
          <form
            ref={formRef}
            data-hero-search
            onSubmit={handleSubmit}
            className={cn(
              "relative animate-fade-in cursor-text max-sm:flex max-sm:min-h-11 max-sm:items-center max-sm:gap-2 max-sm:rounded-[1.375rem] max-sm:px-3 max-sm:py-1.5 max-sm:transition-[background-color,box-shadow] max-sm:duration-base",
              // Open, Unsplash's field turns from grey to clear with a ring around it.
              panelOpen ? "max-sm:bg-transparent max-sm:ring-1 max-sm:ring-[#1d1b19]/80 max-sm:dark:ring-[#f1ece6]/80" : "max-sm:bg-[#1d1b19]/[0.07] max-sm:dark:bg-[#f1ece6]/10"
            )}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              searchRef.current?.focus({ preventScroll: true });
              setSearchOpen(true);
            }}
            style={{ marginTop: "var(--hero-line-mt)", animationDelay: "0.1s", containerType: "inline-size" }}
          >
            {/* Phones: the line is Unsplash's search pill, a magnifier first. */}
            <Search aria-hidden className="size-5 shrink-0 text-ink-soft sm:hidden" strokeWidth={2} />
            <div
              className={cn("relative font-light max-sm:min-w-0 max-sm:flex-1 max-sm:!text-[16px] max-sm:!font-normal max-sm:!tracking-normal", !query ? "h-[2.2em] sm:h-[1em] max-sm:!h-6" : "")}
              // Sized for the longest prompt; a long line written in shrinks with its length, then wraps. (On phones the
              // pill's own 16px text, which is also what keeps iOS from zooming in on focus.)
              style={lineStyle(Math.max(longestPrompt, query.length + 6))}
            >
              <div className={cn("flex justify-center max-sm:justify-start", query ? "items-center" : "absolute inset-0 items-start sm:items-center max-sm:items-center")}>
                {/* Empty: the line spans the width. Typing: it shrinks to the text (wrapping when long), the buttons right after
                    it. On phones the text takes the full width, kept clear of the × in its corner; the keyboard's Search key
                    and "Show N villas" (pinned to the bottom of the screen) do the searching. */}
                <span className={`relative inline-grid min-w-0 ${query ? "max-w-[calc(100%-2.2em)] max-sm:max-w-full" : "w-full"}`}>
                  {/* An invisible copy of the text sizes the field, so it grows a line at a time as the text wraps. */}
                  <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre-wrap pr-[0.08em] text-center max-sm:text-left [overflow-wrap:anywhere]" style={{ lineHeight: 1.15 }}>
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
                    className="col-start-1 row-start-1 block w-full resize-none overflow-hidden border-0 bg-transparent p-0 pr-[0.08em] text-center max-sm:text-left outline-none text-[#1d1b19] dark:text-[#f1ece6] [overflow-wrap:anywhere] cursor-text"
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
                    className="shrink-0 ml-[0.1em] flex items-center justify-center rounded-full text-ink-soft hover:text-[#1d1b19] dark:hover:text-[#f1ece6] transition-colors animate-fade-in max-sm:ml-1 max-sm:!size-8 max-sm:[&>svg]:!size-[18px]"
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
                  className="pointer-events-none absolute inset-0 flex items-start sm:items-center justify-center max-sm:items-center max-sm:justify-start text-[#b7b1ab] dark:text-[#6f6a65] max-sm:text-[#767676] max-sm:dark:text-[#9a948e]"
                >
                  <span className="text-center sm:whitespace-nowrap max-sm:whitespace-nowrap max-sm:text-left max-sm:text-[clamp(12px,4cqw,15px)]" style={{ lineHeight: 1.05 }}>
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
            {/* Phones: with the search open and nothing written, the field's X closes it. */}
            {panelOpen && !query && (
              <button type="button" onClick={clearSearch} aria-label="Close search" className="-mr-1 flex size-9 shrink-0 items-center justify-center rounded-full text-ink-soft sm:hidden">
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
                  "relative -mr-1 flex size-9 shrink-0 items-center justify-center rounded-full transition-colors sm:hidden",
                  speech.listening ? "bg-[#1d1b19] text-[#f1ece6] dark:bg-[#f1ece6] dark:text-[#1d1b19]" : "text-ink-soft"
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
                "pointer-events-none absolute inset-x-0 mx-auto block h-px max-sm:hidden max-w-[min(100%,48rem)] origin-center bg-ink/20 transition-transform duration-slow ease-ds-out",
                panelOpen ? "scale-x-100" : "scale-x-0"
              )}
              style={{ bottom: `calc(-1 * ${hairlineOffset})` }}
            />
            {/* Handwritten hints under the empty line; they step away once it is touched. */}
            <div className="max-sm:hidden">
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

          {/* The other way in: saying it, under the line's hairline. Shown until the villas take the screen, and
              always while listening. */}
          {/* On phones the pill's own microphone says it; this one only returns while it is listening, to say so. */}
          <div className={cn(!speech.listening && "max-sm:hidden")}>
            <HeroVoice show={speech.supported && (speech.listening || !replaced)} listening={speech.listening} onToggle={toggleSpeech} />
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
            // Spans the page under the line, with no box: opening it pushes the vibe row and links down.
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
            className="grid max-sm:-mx-[var(--hero-edge)] transition-[grid-template-rows,opacity] duration-slow ease-ds-out"
            style={{ gridTemplateRows: landingAway ? "0fr" : "1fr", opacity: landingAway ? 0 : 1 }}
          >
          <div ref={vibesRef} className="min-h-0 overflow-hidden">
          {/* Phones: Unsplash's tabs and single-column feed of the feelings, in place of the row of cards below. */}
          <div className="sm:hidden" style={{ marginTop: 8 }}>
            <HeroTabs vibes={vibeCards} />
            <HeroFeed vibes={vibeCards} />
          </div>
          <div className="no-scrollbar flex items-start overflow-x-auto [--vibe:1] max-sm:hidden" style={{ marginTop: u(27), marginInline: `calc(-1 * ${u(36)})`, padding: `0 ${u(36)}`, gap: u(8) }}>
            {vibeCards.map((t, i) => (
              <Link
                key={t.id}
                to={`/collections?feeling=${t.id}`}
                className="group shrink-0 animate-fade-in opacity-0"
                style={{ width: `max(96px, calc(${u(t.size[0])} * var(--vibe)))`, animationDelay: `${0.35 + i * 0.06}s` }}
              >
                <div className="overflow-hidden bg-[#e2dbd2] dark:bg-[#2b2824]" style={{ height: `max(110px, calc(${u(t.size[1])} * var(--vibe)))`, borderRadius: `max(10px, ${u(13)})` }}>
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

          {/* Links and newsletter step aside with the vibe row, and come back when the line is cleared. */}
          <div
            aria-hidden={landingAway}
            {...{ inert: landingAway ? "" : undefined }}
            className="grid transition-[grid-template-rows,opacity,flex-grow] duration-slow ease-ds-out"
            style={{ gridTemplateRows: landingAway ? "0fr" : "1fr", opacity: landingAway ? 0 : 1, flexGrow: landingAway ? 0 : 1 }}
          >
          <div className="flex min-h-0 flex-col overflow-hidden">
          <div className="mt-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-8" style={{ paddingTop: u(6), paddingBottom: u(14) }}>
            <nav aria-label="Hero links" className="flex flex-col animate-fade-in opacity-0" style={{ animationDelay: "0.7s" }}>
              {footerLinks.map((l) => (
                <Link key={l.to} to={l.to} className="w-fit font-semibold transition-opacity hover:opacity-60 max-sm:py-1" style={{ fontSize: text(7.5), lineHeight: 2.07 }}>
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="sm:w-full sm:max-w-[max(280px,34%)] mr-[76px] animate-fade-in opacity-0" style={{ animationDelay: "0.8s" }}>
              <p className="text-ink-soft" style={{ fontSize: text(7.5), lineHeight: 1.5, marginBottom: u(10) }}>
                A curated collection of exclusive villas, selected for their design, feeling, atmosphere, and unforgettable experiences.
              </p>
              <form onSubmit={handleSubscribe} noValidate={false}>
                <label htmlFor="hero-subscribe" className="sr-only">
                  Email address
                </label>
                <div
                  className="relative flex items-center border border-[#1d1b19]/15 dark:border-[#f1ece6]/20 focus-within:border-[#1d1b19]/50 dark:focus-within:border-[#f1ece6]/60 transition-colors"
                  style={{ borderRadius: `max(10px, ${u(10)})`, paddingLeft: `max(12px, ${u(10)})`, paddingRight: u(3), height: `max(44px, ${u(26)})` }}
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
                    placeholder="Your email"
                    autoComplete="email"
                    // 16px on phones: smaller type makes iOS zoom the page in on focus.
                    className="flex-1 min-w-0 h-full bg-transparent outline-none placeholder:text-ink-soft max-sm:!text-[16px]"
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
                    style={{ height: `max(36px, ${u(20)})`, padding: `0 max(12px, ${u(9)})`, borderRadius: `max(8px, ${u(8)})`, fontSize: text(7.5) }}
                  >
                    {subState === "loading" ? "Sending…" : "Subscribe"}
                  </button>
                </div>
                <p
                  role="status"
                  aria-live="polite"
                  className={`${subState === "error" ? "text-red-600 dark:text-red-400" : "text-ink-soft"}`}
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
