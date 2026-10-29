import { Link, useLocation } from "react-router-dom";
import { Heart } from "lucide-react";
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight - 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The home hero draws its own header, so the global bar only appears once the hero is scrolled past.
  const overHero = pathname === "/" && !scrolled && !isOpen;
  const active = navLinks.find((l) => pathname === l.to || pathname.startsWith(`${l.to}/`));

  return (
    <>
      <nav
        className={cn(
          "fixed inset-x-0 top-0 z-nav border-b border-ink/10 bg-canvas/90 text-ink backdrop-blur-md transition-all duration-base ease-ds-out",
          overHero && "pointer-events-none -translate-y-full opacity-0"
        )}
      >
        <Container className="flex h-16 items-center justify-between md:h-20">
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

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            <Button asChild variant="ghost" size="icon-sm" shape="pill" aria-label="Favourites">
              <Link to="/favorites">
                <Heart className="size-4" />
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/quiz">Discover your taste</Link>
            </Button>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <ThemeToggle />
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
