import { Link, useLocation } from "react-router-dom";
import { Menu, X, Heart } from "lucide-react";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { navLinks as links } from "@/lib/nav";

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

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 border-b bg-background/95 backdrop-blur-md border-border text-foreground transition-all duration-300 ${
        overHero ? "-translate-y-full opacity-0 pointer-events-none" : ""
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-20">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="text-2xl font-bold tracking-tight">
            archtaste
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="text-[15px] font-medium line-reveal py-1">
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <Link to="/favorites" aria-label="Favourites" className="p-2 hover:bg-foreground/10 rounded-full transition-colors">
              <Heart className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="text-sm font-semibold px-5 py-2.5 rounded-xl transition-opacity hover:opacity-90 bg-primary text-primary-foreground"
            >
              Plan My Stay
            </Link>
          </div>

          <div className="md:hidden flex items-center gap-1">
            <ThemeToggle />
            <button onClick={() => setIsOpen(!isOpen)} className="p-2" aria-label="Menu">
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-background text-foreground border-t border-border animate-fade-in">
          <div className="px-6 py-8 flex flex-col gap-6">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setIsOpen(false)} className="text-xl font-semibold">
                {l.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className="text-sm font-semibold bg-primary text-primary-foreground px-5 py-3.5 rounded-xl text-center mt-2"
            >
              Plan My Stay
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
