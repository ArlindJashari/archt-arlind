import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { villas, tasteArchetypes, type Feeling } from "@/data/villas";
import { getTasteImage, getTasteVillas } from "@/lib/taste";
import { navLinks } from "@/lib/nav";
import { subscribe } from "@/lib/subscribe";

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

const keywordToFeeling: { keywords: string[]; feeling: Feeling }[] = [
  { keywords: ["disconnect", "disappear", "escape", "silence", "quiet", "alone"], feeling: "disconnect" },
  { keywords: ["inspire", "creativ", "art", "design"], feeling: "inspired" },
  { keywords: ["celebrat", "party", "gather", "friends"], feeling: "celebrate" },
  { keywords: ["nature", "jungle", "forest", "garden", "outdoor"], feeling: "nature" },
  { keywords: ["famil", "kids", "children"], feeling: "family" },
  { keywords: ["privacy", "privat", "secluded", "romantic", "wife", "husband", "couple", "honeymoon", "anniversary"], feeling: "privacy" },
];

const countryAliases: Record<string, string> = {
  swiss: "Switzerland",
  greek: "Greece",
  italian: "Italy",
  french: "France",
  portuguese: "Portugal",
  indonesian: "Indonesia",
};

const guestPatterns = [
  /\b(\d{1,2})\s*(?:of\s+(?:my|our)\s+)?(?:family|team|friends|people|guests|colleagues|members|adults)/,
  /\b(?:team|group|party|family)\s+of\s+(\d{1,2})\b/,
];

const findCountry = (q: string) => {
  const direct = villas.find((v) => new RegExp(`\\b${v.country.toLowerCase()}\\b`).test(q));
  if (direct) return direct.country;
  const alias = Object.keys(countryAliases).find((a) => new RegExp(`\\b${a}\\b`).test(q));
  if (alias) return countryAliases[alias];
  const byPlace = villas.find((v) => q.includes(v.location.toLowerCase().replace(/\s*\d+$/, "")));
  return byPlace?.country;
};

const findGuests = (q: string) => {
  for (const pattern of guestPatterns) {
    const n = Number(q.match(pattern)?.[1]);
    if (n >= 2 && n <= 30) return n;
  }
  return undefined;
};

// Every size in the hero is expressed in "reference pixels": the layout was drawn on a 744x544 board,
// and --u is the length of one of those pixels, scaled to whichever viewport side is the limiting one.
const u = (n: number) => `calc(${n} * var(--u))`;
// Small copy never drops below a readable size, whatever the scale.
const text = (n: number) => `max(10px, ${u(n)})`;

const tasteCardSizes: [number, number][] = [
  [126, 146],
  [185, 165],
  [158, 204],
  [168, 138],
];

const footerLinks = [
  { to: "/explore", label: "Explore by taste" },
  { to: "/quiz", label: "/ Take the taste quiz" },
  { to: "/collections", label: "Collections" },
  { to: "/concierge", label: "Concierge" },
  { to: "/about", label: "About" },
];

const longestPrompt = promptPrefix.length + 1 + Math.max(...promptWords.map((p) => p.word.length));

const heroVars = {
  "--u": "max(0.95px, min(calc(100vw / 744), calc(100svh / 544)))",
} as CSSProperties;

const HeroSection = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  // out: fading up and away, pre: parked below (no transition), in: settled in place.
  const [wordPhase, setWordPhase] = useState<"in" | "out" | "pre">("in");
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [subState, setSubState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const searchRef = useRef<HTMLInputElement>(null);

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

  const tasteCards = useMemo(
    () =>
      tasteArchetypes.map((a, i) => ({
        name: a.name,
        image: getTasteImage(a.name),
        count: getTasteVillas(a.name).matches.length,
        size: tasteCardSizes[i % tasteCardSizes.length],
      })),
    []
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.toLowerCase();
    const typedMatch = keywordToFeeling.find(({ keywords }) => keywords.some((k) => new RegExp(`\\b${k}`).test(q)));
    // Submitting an empty line searches for the word currently on screen.
    const feeling = query.trim() ? typedMatch?.feeling : promptWords[wordIndex].feeling;
    const params = new URLSearchParams();
    if (feeling) params.set("feeling", feeling);
    const country = findCountry(q);
    if (country) params.set("country", country);
    const guests = findGuests(q);
    if (guests) params.set("guests", String(guests));
    const search = params.toString();
    navigate(search ? `/explore?${search}` : "/explore");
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
        padding: `${u(27)} 0 ${u(23)}`,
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

        <div className="flex flex-col flex-1" style={{ padding: `0 ${u(36)}` }}>
          <h1 className="sr-only">Find a villa by architectural taste</h1>
          <form
            onSubmit={handleSubmit}
            className="relative animate-fade-in cursor-text"
            onClick={(e) => {
              if (!(e.target as HTMLElement).closest("button")) searchRef.current?.focus();
            }}
            style={{ marginTop: u(24), animationDelay: "0.1s", containerType: "inline-size" }}
          >
            <div
              className="relative font-light h-[2.2em] sm:h-[1em]"
              style={{
                // Desktop: the viewport scale, capped so the longest line fits on one line. Phones wrap instead.
                fontSize: `max(26px, min(${u(34)}, calc(100cqw / ${(longestPrompt * 0.45).toFixed(1)})))`,
                lineHeight: 1,
                letterSpacing: "-0.035em",
              }}
            >
              <div className="absolute inset-0 flex items-start sm:items-center justify-center">
                {/* Empty: the input spans the line. Typing: it shrinks to the text, so the button sits right after it. */}
                <span className={`relative inline-grid ${query ? "max-w-[calc(100%-1.2em)]" : "w-full"}`}>
                  <span aria-hidden="true" className="invisible col-start-1 row-start-1 overflow-hidden whitespace-pre pr-[0.08em]">
                    {query || " "}
                  </span>
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Find a villa by architectural taste. Describe the stay you're looking for"
                    enterKeyHint="search"
                    autoComplete="off"
                    className="absolute left-0 w-full bg-transparent text-center outline-none text-[#1d1b19] dark:text-[#f1ece6] top-[-0.35em] h-[1.7em] cursor-text"
                    style={{ font: "inherit", letterSpacing: "inherit", caretColor: query ? undefined : "transparent" }}
                  />
                </span>
                {query && (
                  <button
                    type="submit"
                    aria-label="Search villas"
                    className="shrink-0 ml-[0.2em] flex items-center justify-center rounded-full bg-[#1d1b19] text-[#f1ece6] dark:bg-[#f1ece6] dark:text-[#1d1b19] hover:opacity-80 transition-opacity"
                    style={{ width: "0.9em", height: "0.9em" }}
                  >
                    <ArrowRight style={{ width: "0.4em", height: "0.4em" }} />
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
          </form>

          <p className="font-semibold animate-fade-in" style={{ marginTop: u(27), fontSize: text(8), lineHeight: 1.2, animationDelay: "0.25s" }}>
            Showcasing the vibe
          </p>

          <div className="no-scrollbar flex items-start overflow-x-auto" style={{ marginTop: u(12), marginInline: `calc(-1 * ${u(36)})`, padding: `0 ${u(36)}`, gap: u(8) }}>
            {tasteCards.map((t, i) => (
              <Link
                key={t.name}
                to={`/explore?taste=${encodeURIComponent(t.name)}`}
                className="group shrink-0 animate-fade-in opacity-0"
                style={{ width: `max(96px, ${u(t.size[0])})`, animationDelay: `${0.35 + i * 0.06}s` }}
              >
                <div className="overflow-hidden bg-[#e2dbd2] dark:bg-[#2b2824]" style={{ height: `max(110px, ${u(t.size[1])})`, borderRadius: `max(10px, ${u(13)})` }}>
                  <img src={t.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading={i < 5 ? "eager" : "lazy"} />
                </div>
                <p className="font-semibold truncate" style={{ marginTop: u(6), fontSize: text(7.5), lineHeight: 1.45 }}>
                  {t.name}
                </p>
                <p className="text-[#a9a39d] dark:text-[#7d7771] truncate" style={{ fontSize: text(7), lineHeight: 1.45 }}>
                  {t.count} {t.count === 1 ? "villa" : "villas"}
                </p>
              </Link>
            ))}
          </div>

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
    </section>
  );
};

export default HeroSection;
