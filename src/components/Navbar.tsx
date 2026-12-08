import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { CalendarDays, ChevronRight, Equal, Menu, Search, User, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { navLinks } from "@/lib/nav";
import { PhoneSearch } from "@/components/PhoneSearch";
import { feelingTabs } from "@/lib/feeling-tabs";
import { FeedTabs, LogoMark, cn, usePhone, type FeedTab } from "@/design-system";

/**
 * Every page's header, after Soho Home: a black strip (currency, the newsletter line, sign in and membership) over
 * a bar with the pages on the left, the name in the middle and search, journal and planning on the right. Below
 * `lg` the bar is the menu and search icons, the name, then account and planning icons. Both stay at the top.
 *
 * Phones follow Unsplash instead: no strip, the mark on the left and the icons on the right, with the search pill and
 * a page's tabs held under them. The home page and the quiz's invitation open on their own first screen, so there the
 * pill (and the home page's tabs) join once that is scrolled past; a villa has its photograph and booking bar instead.
 */

const signIn = { to: "/sign-in", label: "Sign in" };
const membership = { to: "/membership", label: "Membership" };
const plan = { to: "/contact", label: "Plan my stay" };
const journal = { to: "/journal", label: "Journal" };

const link = "flex min-h-11 items-center whitespace-nowrap text-nav underline-offset-4 hover:underline aria-[current=page]:underline";
const stripLink = "flex h-full items-center whitespace-nowrap underline-offset-4 hover:underline";
const iconButton = "flex size-10 items-center justify-center";

/** The menu below `lg`: a panel from the left, a row for every page, membership at its foot. */
const MenuDrawer = ({ onClose, theme }: { onClose: () => void; theme: boolean }) => {
  const { pathname } = useLocation();
  const button = "flex h-12 items-center justify-center border border-ink text-small font-semibold";
  return (
    <div className="lg:hidden">
      <button type="button" aria-label="Close menu" tabIndex={-1} onClick={onClose} className="fixed inset-0 z-overlay animate-fade-in cursor-default bg-deep/30" />
      <div role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent className="fixed inset-y-0 left-0 z-overlay max-sm:left-auto max-sm:right-0 flex w-[min(24rem,calc(100%-3rem))] animate-fade-in flex-col overflow-y-auto bg-canvas px-6 pb-4 text-ink">
        <button type="button" onClick={onClose} aria-label="Close menu" className="-ml-3 flex size-14 shrink-0 items-center justify-center">
          <X className="size-5" strokeWidth={1.25} />
        </button>
        <nav aria-label="Menu">
          {[...navLinks, journal, plan].map((l) => (
            <Link key={l.to} to={l.to} onClick={onClose} aria-current={pathname === l.to ? "page" : undefined} className="flex min-h-12 items-center justify-between gap-4 text-body aria-[current=page]:underline">
              {l.label}
              <ChevronRight className="size-5" strokeWidth={1.25} />
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3 pt-8">
          <Link to={membership.to} onClick={onClose} className={cn(button, "bg-ink text-canvas")}>
            {membership.label}
          </Link>
          <Link to={signIn.to} onClick={onClose} className={button}>
            {signIn.label}
          </Link>
          {theme && (
            <div className="flex items-center justify-between">
              <span className="text-body">Appearance</span>
              <ThemeToggle />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Navbar = ({ tabs }: { tabs?: FeedTab[] }) => {
  const phone = usePhone();
  const [isOpen, setIsOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [past, setPast] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setAtTop(window.scrollY < 8);
      setPast(window.scrollY > 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // A new page opens with the menu shut.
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

  // There is one search, the home page's line: go to it.
  const search = () => {
    if (pathname !== "/") return navigate("/?search");
    window.scrollTo(0, 0);
    document.querySelector<HTMLTextAreaElement>("[data-hero-search] textarea")?.focus({ preventScroll: true });
  };

  const mobileIcon = "size-5";

  const home = pathname === "/";
  const opening = home || pathname === "/quiz";
  const pill = phone && !pathname.startsWith("/villa/") && (!opening || past);
  const row = tabs ?? (home && past ? feelingTabs({ label: "Featured", to: "/", active: true }) : undefined);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-nav">
        <div className="relative flex h-[var(--ds-strip-h)] items-center justify-center bg-strip px-6 text-center text-banner font-light text-on-strip max-sm:hidden">
          <span className="absolute left-6 max-lg:hidden">Prices in EUR</span>
          <Link to={membership.to} className="underline-offset-4 hover:underline">
            Sign up to our newsletter to hear about new villas, travel stories, &amp; private offers
          </Link>
          <div className="absolute inset-y-0 right-6 flex gap-6 max-lg:hidden">
            <Link to={signIn.to} className={stripLink}>
              {signIn.label}
            </Link>
            <Link to={membership.to} className={stripLink}>
              {membership.label}
            </Link>
          </div>
        </div>

        <nav
          aria-label="Site"
          className={cn(
            "transition-colors duration-base ease-ds-out",
            "bg-canvas text-ink",
            // The home page's search lays its results over the page: at the very top the bar needs no surface.
            pathname === "/" && atTop && "bg-transparent",
            // The quiz's invitation opens on a photograph: the bar lies over it in white.
            pathname === "/quiz" && atTop && "bg-transparent text-on-image",
            phone && past && "border-b border-ink/15"
          )}
        >
          {phone ? (
            <div className="flex h-14 items-center justify-between pl-gutter pr-2">
              <Link to="/" aria-label="archtaste home" className="flex min-h-11 items-center gap-2">
                <LogoMark className="h-6" />
                <span className="text-body font-semibold">archtaste</span>
              </Link>
              <div className="flex items-center">
                <ThemeToggle className="hover:bg-transparent" />
                <Link to={signIn.to} aria-label={signIn.label} className={iconButton}>
                  <User className={mobileIcon} strokeWidth={1.5} />
                </Link>
                <Link to={plan.to} aria-label={plan.label} className={iconButton}>
                  <CalendarDays className={mobileIcon} strokeWidth={1.5} />
                </Link>
                <button type="button" onClick={() => setIsOpen(true)} aria-label="Open menu" aria-expanded={isOpen} className={iconButton}>
                  <Menu className="size-6" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ) : (
            <div className="relative flex h-14 items-center justify-between px-2 lg:h-[68px] lg:px-6">
              <div className="flex items-center lg:hidden">
                <button type="button" onClick={() => setIsOpen(true)} aria-label="Open menu" aria-expanded={isOpen} className={iconButton}>
                  <Equal className="size-6" strokeWidth={1.25} />
                </button>
                <button type="button" onClick={search} aria-label="Search" className={iconButton}>
                  <Search className={mobileIcon} strokeWidth={1.25} />
                </button>
              </div>
              <ul className="hidden items-center gap-6 lg:flex">
                {navLinks.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} aria-current={pathname === l.to ? "page" : undefined} className={link}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <Link to="/" aria-label="archtaste home" className="absolute left-1/2 flex min-h-11 min-w-11 -translate-x-1/2 items-center justify-center">
                <LogoMark className="h-6" />
              </Link>

              <div className="flex items-center lg:hidden">
                <ThemeToggle className="hover:bg-transparent" />
                <Link to={signIn.to} aria-label={signIn.label} className={iconButton}>
                  <User className={mobileIcon} strokeWidth={1.25} />
                </Link>
                <Link to={plan.to} aria-label={plan.label} className={iconButton}>
                  <CalendarDays className={mobileIcon} strokeWidth={1.25} />
                </Link>
              </div>
              <div className="hidden items-center gap-6 lg:flex">
                <button type="button" onClick={search} className={link}>
                  Search
                </button>
                <Link to={journal.to} aria-current={pathname === journal.to ? "page" : undefined} className={link}>
                  {journal.label}
                </Link>
                <Link to={plan.to} aria-current={pathname === plan.to ? "page" : undefined} className={link}>
                  {plan.label}
                </Link>
                <ThemeToggle className="-mx-3 hover:bg-transparent" />
              </div>
            </div>
          )}
          {pill && (
            <div className="px-gutter py-1">
              <PhoneSearch />
            </div>
          )}
          {phone && row && <FeedTabs tabs={row} label="Feelings" />}
        </nav>
      </header>

      {isOpen && <MenuDrawer onClose={() => setIsOpen(false)} theme />}
    </>
  );
};

export default Navbar;
