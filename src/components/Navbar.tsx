import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { navLinks } from "@/lib/nav";

// The taste quiz is the bar's call to action, so it is not repeated among the links.
const links = navLinks.filter((l) => l.to !== "/quiz");
import { Button, Container, Logo, MenuButton, MenuOverlay, cn } from "@/design-system";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  // Reading down, past the very top: on a villa page that hides the bar, and any move up brings it back. Small
  // moves (under 6px) are ignored so a trackpad's jitter doesn't make it flicker.
  const [readingDown, setReadingDown] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > window.innerHeight - 120);
      if (y <= 80) setReadingDown(false);
      if (Math.abs(y - last) < 6) return;
      if (y > 80) setReadingDown(y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The home hero draws its own header, so the global bar only appears once the hero is scrolled past.
  const overHero = pathname === "/" && !scrolled && !isOpen;
  // A villa's full-screen photograph (at dusk) runs under the bar: until it is scrolled past, the bar is clear, in light ink.
  const onVilla = pathname.startsWith("/villa/");
  const overImage = onVilla && !scrolled && !isOpen;
  // Past it, the villa page is on the warm dark, so the bar is too: warm dark glass, cream ink.
  const night = onVilla && !overImage;
  // On a villa page the bar isn't sticky: it slides away while reading down and returns on the way back up.
  const tucked = onVilla && readingDown && !isOpen;
  const active = navLinks.find((l) => pathname === l.to || pathname.startsWith(`${l.to}/`));

  return (
    <>
      <nav
        className={cn(
          "fixed inset-x-0 top-0 z-nav border-b transition-all duration-base ease-ds-out",
          overImage
            ? "border-transparent bg-transparent text-on-image"
            : night
              ? "border-on-deep/10 bg-night/85 text-on-deep backdrop-blur-md"
              : "border-ink/10 bg-canvas/90 text-ink backdrop-blur-md",
          (overHero || tucked) && "pointer-events-none -translate-y-full opacity-0"
        )}
      >
        <Container className="flex h-[var(--ds-nav-h)] items-center justify-between">
          <Link to="/" aria-label="archtaste home">
            <Logo />
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                aria-current={active?.to === l.to ? "page" : undefined}
                className="line-reveal whitespace-nowrap py-1 text-small font-medium"
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* The villa page sets its own light and dark, so it offers no theme switch. */}
          <div className="hidden items-center gap-2 lg:flex">
            {!onVilla && <ThemeToggle />}
            <Button asChild size="sm" variant={onVilla ? "inverse" : undefined}>
              <Link to="/quiz">Discover your taste</Link>
            </Button>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            {!onVilla && <ThemeToggle />}
            <MenuButton open={isOpen} onClick={() => setIsOpen(true)} />
          </div>
        </Container>
      </nav>

      <MenuOverlay
        open={isOpen}
        onClose={() => setIsOpen(false)}
        activeKey={active?.to}
        items={[...links.map((l) => ({ key: l.to, label: l.label, to: l.to })), { key: "/quiz", label: "Discover your taste", to: "/quiz" }]}
      />
    </>
  );
};

export default Navbar;
