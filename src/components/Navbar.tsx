import { Link, useLocation } from "react-router-dom";
import { useEffect, useState, type CSSProperties } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { navLinks } from "@/lib/nav";
import { Menu, X } from "lucide-react";
import { PhoneMenu } from "@/components/PhoneMenu";
import { PhoneSearch } from "@/components/PhoneSearch";
import { FeedTabs, LogoMark, cn, usePhone, type FeedTab } from "@/design-system";

/**
 * Every page's header, drawn exactly as the home hero draws its own: the mark and "archtaste" on the left and a
 * three-line menu on the right, at the hero's height and distance from the top, sized in the hero's board unit.
 * The menu opens the hero's menu too: the pages in large light type on the cream, the theme switch at the foot.
 *
 * At the top of a page the header sits on the page, clear. Reading down, it slides away; any move back up brings
 * it back, then as a bar on the page's own surface (the warm dark on a villa page, past its photograph).
 */

// The home hero's board unit (tokens.css: --ds-u) and its header's measures.
const u = (n: number) => `calc(${n} * var(--ds-u))`;
const ROW = `max(56px, ${u(56)})`;

const Navbar = ({ tabs }: { tabs?: FeedTab[] }) => {
  const phone = usePhone();
  const [isOpen, setIsOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [pastFold, setPastFold] = useState(false);
  const [pastSearch, setPastSearch] = useState(false);
  const { pathname } = useLocation();

  // Reading down, past the very top, hides the bar, and any move up brings it back. Small moves (under 6px) are
  // ignored so a trackpad's jitter doesn't make it flicker.
  const [readingDown, setReadingDown] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setAtTop(y < 8);
      setPastFold(y > window.innerHeight - 120);
      setPastSearch(y > 112);
      if (y <= 80) setReadingDown(false);
      if (Math.abs(y - last) < 6) return;
      if (y > 80) setReadingDown(y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // A new page opens with its header in place and the menu shut.
  useEffect(() => setIsOpen(false), [pathname]);

  // The menu holds the page still beneath it, and Escape shuts it.
  useEffect(() => {
    if (!isOpen) return;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    // Floating buttons (the chat) step aside while the menu covers the page.
    document.documentElement.dataset.menuOpen = "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = overflow;
      delete document.documentElement.dataset.menuOpen;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  // The home hero draws its own header, so this one only appears once the hero is scrolled past (on phones, once the
  // hero's header and search line are).
  const overHero = pathname === "/" && !(phone ? pastSearch : pastFold) && !isOpen;
  // A villa's full-screen photograph runs under the header: until it is scrolled past, the header is in light ink.
  const onVilla = pathname.startsWith("/villa/");
  const overImage = onVilla && !pastFold && !isOpen;
  // Past it, the villa page is on the warm dark, so the bar is too.
  const night = onVilla && !overImage && !isOpen;
  // Clear at the top of a page and over a villa's photograph; a bar on the page's surface once scrolled.
  const clear = isOpen || atTop || overImage;
  // Phones keep the header in place while reading, as the home page's feed pattern does.
  const tucked = readingDown && !isOpen && !phone;
  // The villa page opens on its photograph and has its booking bar: no search over it.
  const search = phone && !onVilla;

  const header: CSSProperties = { paddingTop: clear && !phone ? u(27) : 0 };

  return (
    <>
      <nav
        aria-label="Site"
        className={cn(
          "fixed inset-x-0 top-0 z-nav transition-[transform,opacity,background-color,padding] duration-base ease-ds-out",
          clear
            ? cn("bg-transparent", overImage ? "text-on-image" : "text-ink", search && !isOpen && "max-sm:bg-canvas")
            : night
              ? "border-b border-on-deep/10 bg-night/85 text-on-deep backdrop-blur-md"
              : // Frosted glass: lightly tinted and blurred, so the bar takes the colour of what runs under it (a
                // the cream, a photograph) instead of laying a pale band across it.
                "border-b border-ink/5 bg-canvas/40 text-ink backdrop-blur-xl backdrop-saturate-150 max-sm:border-ink/15 max-sm:bg-canvas",
          (overHero || tucked) && "pointer-events-none -translate-y-full opacity-0"
        )}
        style={header}
      >
        <div className="flex items-center justify-between px-gutter" style={{ height: ROW }}>
          <Link to="/" aria-label="archtaste home" className="flex min-h-11 items-center gap-2" onClick={() => setIsOpen(false)}>
            <LogoMark className={cn("max-sm:!h-6", !overImage && !night && "fill-brand")} style={{ height: `max(18px, ${u(20)})` }} />
            <span className="font-semibold tracking-tight max-sm:!text-[17px]" style={{ fontSize: `max(12px, ${u(9)})` }}>
              archtaste
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen((o) => !o)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="-mr-3 flex min-h-11 min-w-11 flex-col items-center justify-center gap-[0.28em]"
            style={{ fontSize: `max(14px, ${u(16)})` }}
          >
            {phone ? (
              isOpen ? <X className="size-6" strokeWidth={2} /> : <Menu className="size-6" strokeWidth={2} />
            ) : isOpen ? (
              <span className="relative block h-[0.8em] w-[0.8em] before:absolute before:inset-x-0 before:top-1/2 before:h-[1.5px] before:rotate-45 before:bg-current after:absolute after:inset-x-0 after:top-1/2 after:h-[1.5px] after:-rotate-45 after:bg-current" />
            ) : (
              <>
                <span className="block h-[1.5px] w-[0.8em] bg-current" />
                <span className="block h-[1.5px] w-[0.8em] bg-current" />
                <span className="block h-[1.5px] w-[0.8em] bg-current" />
              </>
            )}
          </button>
        </div>
        {search && (
          <div className="px-gutter py-1">
            <PhoneSearch />
          </div>
        )}
        {phone && tabs && <FeedTabs tabs={tabs} label="Feelings" />}
      </nav>

      {isOpen && phone && <PhoneMenu onClose={() => setIsOpen(false)} theme={!onVilla} />}

      {/* The home hero's menu: every page in large light type on the cream, the current one in full ink. */}
      {isOpen && !phone && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[calc(var(--ds-z-nav)-1)] flex animate-fade-in flex-col justify-center bg-canvas text-ink" style={{ padding: `0 ${u(36)}` }}>
          <nav className="flex flex-col" style={{ gap: u(8) }}>
            {navLinks.map((l) => {
              const current = pathname === l.to || pathname.startsWith(`${l.to}/`);
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={cn("w-fit font-serif transition-colors duration-base hover:text-ink", current ? "text-ink" : "text-ink/40")}
                  style={{ fontSize: `max(28px, ${u(34)})`, lineHeight: 1.1 }}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
          {/* The villa page sets its own light and dark, so it offers no theme switch. */}
          {!onVilla && (
            <div className="absolute" style={{ bottom: u(16), left: u(30) }}>
              <ThemeToggle />
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Navbar;
