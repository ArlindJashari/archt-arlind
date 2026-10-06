import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="bg-primary text-primary-foreground dark:bg-card dark:text-foreground dark:border-t dark:border-border section-padding">
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
        <div className="md:col-span-1">
          <h3 className="font-serif text-2xl mb-4">archtaste</h3>
          <p className="text-sm opacity-70 leading-relaxed max-w-xs">
            A curated collection of 40 exclusive villas, selected for their architecture, atmosphere, and unforgettable experiences.
          </p>
        </div>

        <div>
          <h4 className="text-label mb-4 opacity-50 dark:opacity-70">Discover</h4>
          <div className="flex flex-col gap-3">
            <Link to="/explore" className="text-sm opacity-70 hover:opacity-100 transition-opacity">Explore by Taste</Link>
            <Link to="/quiz" className="text-sm opacity-70 hover:opacity-100 transition-opacity">Taste Quiz</Link>
            <Link to="/collections" className="text-sm opacity-70 hover:opacity-100 transition-opacity">Collections</Link>
            <Link to="/journal" className="text-sm opacity-70 hover:opacity-100 transition-opacity">Journal</Link>
          </div>
        </div>

        <div>
          <h4 className="text-label mb-4 opacity-50 dark:opacity-70">Services</h4>
          <div className="flex flex-col gap-3">
            <Link to="/concierge" className="text-sm opacity-70 hover:opacity-100 transition-opacity">Concierge</Link>
            <Link to="/about" className="text-sm opacity-70 hover:opacity-100 transition-opacity">Our Curation Method</Link>
            <Link to="/contact" className="text-sm opacity-70 hover:opacity-100 transition-opacity">Plan My Stay</Link>
          </div>
        </div>

        <div>
          <h4 className="text-label mb-4 opacity-50 dark:opacity-70">Connect</h4>
          <div className="flex flex-col gap-3">
            <span className="text-sm opacity-70">hello@archtaste.com</span>
            <span className="text-sm opacity-70">+33 1 42 86 00 00</span>
            <span className="text-sm opacity-70">Instagram</span>
          </div>
        </div>
      </div>

      <div className="border-t border-primary-foreground/10 dark:border-border mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-xs opacity-40">© 2026 archtaste. All rights reserved.</p>
        <div className="flex gap-6">
          <span className="text-xs opacity-40">Privacy</span>
          <span className="text-xs opacity-40">Terms</span>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
