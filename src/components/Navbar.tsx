import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, type ReactNode } from "react";
import { CalendarDays, ChevronRight, Equal, Menu, Search, User, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { navLinks } from "@/lib/nav";
import { FeedTabs, Logo, LogoMark, cn, useCompact, type FeedTab } from "@/design-system";

/**
 * Every page's header, after Soho Home: a black strip (currency, the newsletter line, sign in and membership) over
 * a bar with the pages on the left, the name in the middle and search, journal and planning on the right. Below
 * `lg` the bar is the menu and search icons, the name, then account and planning icons. Both stay at the top.
 *
 * Phones follow Unsplash instead: no strip, the mark on the left and the icons on the right, with a page's tabs held
 * under them. The main places are in the bottom bar (BottomNav), so there is no search pill up here.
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
      <div role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent className="fixed inset-y-0 left-0 z-overlay max-lg:left-auto max-lg:right-0 flex w-[min(24rem,calc(100%-3rem))] animate-fade-in flex-col overflow-y-auto bg-canvas px-6 pb-4 text-ink">
        <button type="button" onClick={onClose} aria-label="Close menu" className="-ml-3 flex size-14 shrink-0 items-center justify-center">
          <X className="size-5" strokeWidth={1.5} />
        </button>
        <nav aria-label="Menu">
          {[...navLinks, journal, plan].map((l) => (
            <Link key={l.to} to={l.to} onClick={onClose} aria-current={pathname === l.to ? "page" : undefined} className="flex min-h-12 items-center justify-between gap-4 text-body aria-[current=page]:underline">
              {l.label}
              <ChevronRight className="size-5" strokeWidth={1.5} />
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

const Navbar = ({
  tabs,
  headerLeft,
  headerRow,
  chipsRow,
  desktopChipsRow,
  searchBar,
}: {
  tabs?: FeedTab[];
  /** Phones: replaces the logo on the left (e.g. a Back button on Villa Detail). */
  headerLeft?: ReactNode;
  /** Phones: what sits in the header's row beside the mark (it brings its own right alignment). */
  headerRow?: ReactNode;
  /** Phones: a row of chips under the header's row. */
  chipsRow?: ReactNode;
  /** Desktop: a row of chips docked directly inside the fixed header so it never separates on scroll. */
  desktopChipsRow?: ReactNode;
  /** Collections & Villa Detail: Airbnb-style top bar with logo left, Where · Dates · Guests center, quiet links right. */
  searchBar?: ReactNode;
}) => {
  const phone = useCompact();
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

  // The bottom bar (phones and tablets) opens the same menu.
  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener("archtaste:open-menu", open);
    return () => window.removeEventListener("archtaste:open-menu", open);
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
  const row = tabs;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-nav">
        {home && (
          <div className="relative flex h-[var(--ds-strip-h)] items-center justify-center bg-strip px-6 text-center text-banner font-light text-on-strip max-lg:hidden">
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
        )}

        <nav
          aria-label="Site"
          className={cn(
            "transition-colors duration-base ease-ds-out",
            searchBar ? "bg-canvas-sunk text-ink" : "bg-canvas text-ink",
            // The home page's search lays its results over the page: at the very top the bar needs no surface.
            pathname === "/" && atTop && "bg-transparent",
            // On desktop /collections, the sunk ChipRow sits directly beneath this bar and carries the bottom border.
            (searchBar && (phone || pathname !== "/collections") || (!searchBar && phone && past)) && "border-b border-ink/10"
          )}
        >
          {phone ? (
            <div className={cn("flex items-center gap-2 px-gutter", searchBar ? "h-[68px]" : "h-[52px]")}>
              {headerLeft ? (
                headerLeft
              ) : (
                !searchBar && (
                  <Link to="/" aria-label="archtaste home" className="flex h-11 shrink-0 items-center pr-3">
                    <LogoMark className="h-7" />
                  </Link>
                )
              )}
              {searchBar && <div className="min-w-0 flex-1">{searchBar}</div>}
              {headerRow}
            </div>
          ) : searchBar ? (
            <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 lg:h-[76px]">
              <div className="flex items-center justify-self-start">
                <Link to="/" aria-label="archtaste home" className="flex min-h-11 items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
                  <Logo className="gap-2.5 [&_span]:text-lg [&_span]:font-medium [&_svg]:h-7" />
                </Link>
              </div>

              <div className="justify-self-center">{searchBar}</div>

              <div className="flex items-center justify-self-end gap-5">
                {pathname !== "/collections" && (
                  <Link to="/collections" className={link}>
                    Collections
                  </Link>
                )}
                <Link to={plan.to} aria-current={pathname === plan.to ? "page" : undefined} className={link}>
                  {plan.label}
                </Link>
                <ThemeToggle className="-mr-3 hover:bg-transparent" />
              </div>
            </div>
          ) : (
            <div className="relative flex h-14 items-center justify-between px-2 lg:h-[68px] lg:px-6">
              <div className="flex items-center lg:hidden">
                <button type="button" onClick={() => setIsOpen(true)} aria-label="Open menu" aria-expanded={isOpen} className={iconButton}>
                  <Equal className="size-6" strokeWidth={1.5} />
                </button>
                <button type="button" onClick={search} aria-label="Search" className={iconButton}>
                  <Search className={mobileIcon} strokeWidth={1.5} />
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
                  <User className={mobileIcon} strokeWidth={1.5} />
                </Link>
                <Link to={plan.to} aria-label={plan.label} className={iconButton}>
                  <CalendarDays className={mobileIcon} strokeWidth={1.5} />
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
          {phone && row && <FeedTabs tabs={row} label="Feelings" />}
          {phone && chipsRow}
          {!phone && desktopChipsRow}
        </nav>
      </header>

      {isOpen && <MenuDrawer onClose={() => setIsOpen(false)} theme />}
    </>
  );
};

export default Navbar;
