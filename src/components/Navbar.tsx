import { Link } from "react-router-dom";
import { Menu, X, Heart } from "lucide-react";
import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-20">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="font-serif text-xl md:text-2xl tracking-tight md:-translate-y-[0.25em]">
            archtaste
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/explore" className="text-label line-reveal py-1">Explore</Link>
            <Link to="/collections" className="text-label line-reveal py-1">Collections</Link>
            <Link to="/quiz" className="text-label line-reveal py-1">Taste Quiz</Link>
            <Link to="/concierge" className="text-label line-reveal py-1">Concierge</Link>
            <Link to="/journal" className="text-label line-reveal py-1">Journal</Link>
            <Link to="/about" className="text-label line-reveal py-1">About</Link>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            <Link to="/favorites" className="p-2 hover:bg-secondary rounded-full transition-colors">
              <Heart className="w-4 h-4" />
            </Link>
            <Link to="/contact" className="text-label bg-primary text-primary-foreground px-5 py-2.5 rounded-sm hover:opacity-90 transition-opacity">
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
        <div className="md:hidden bg-background border-t border-border animate-fade-in">
          <div className="px-6 py-8 flex flex-col gap-6">
            <Link to="/explore" onClick={() => setIsOpen(false)} className="text-editorial-sm">Explore</Link>
            <Link to="/collections" onClick={() => setIsOpen(false)} className="text-editorial-sm">Collections</Link>
            <Link to="/quiz" onClick={() => setIsOpen(false)} className="text-editorial-sm">Taste Quiz</Link>
            <Link to="/concierge" onClick={() => setIsOpen(false)} className="text-editorial-sm">Concierge</Link>
            <Link to="/journal" onClick={() => setIsOpen(false)} className="text-editorial-sm">Journal</Link>
            <Link to="/about" onClick={() => setIsOpen(false)} className="text-editorial-sm">About</Link>
            <Link to="/contact" onClick={() => setIsOpen(false)} className="text-label bg-primary text-primary-foreground px-5 py-3 rounded-sm text-center mt-4">Plan My Stay</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
