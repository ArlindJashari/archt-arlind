import { Link, useLocation } from "react-router-dom";
import { BookOpen, ChevronRight, LayoutGrid, MessageCircle, Sparkles } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { navLinks } from "@/lib/nav";

const icons = { "/collections": LayoutGrid, "/quiz": Sparkles, "/concierge": MessageCircle, "/philosophy": BookOpen } as const;

/** The home page's phone menu, for every other page: a card under the header with a row for every page. */
export const PhoneMenu = ({ onClose, theme }: { onClose: () => void; theme: boolean }) => {
  const { pathname } = useLocation();
  return (
    <>
      <button type="button" aria-label="Close menu" tabIndex={-1} onClick={onClose} className="fixed inset-0 z-[calc(var(--ds-z-nav)-1)] cursor-default bg-deep/20" />
      <div role="dialog" aria-label="Menu" data-lenis-prevent className="fixed inset-x-2 top-14 z-nav animate-fade-in rounded-card border border-ink/15 bg-canvas text-ink shadow-float">
        <ul className="py-2">
          {navLinks.map((l) => {
            const Icon = icons[l.to as keyof typeof icons] ?? LayoutGrid;
            return (
              <li key={l.to}>
                <Link to={l.to} onClick={onClose} aria-current={pathname === l.to ? "page" : undefined} className="flex min-h-14 items-center gap-4 px-5">
                  <Icon className="size-6 shrink-0 text-ink-soft" />
                  <span className="flex-1 text-body font-medium">{l.label}</span>
                  <ChevronRight className="size-5 text-ink-subtle" />
                </Link>
              </li>
            );
          })}
        </ul>
        {theme && (
          <div className="flex items-center justify-between border-t border-ink/15 py-1 pl-5 pr-2">
            <span className="text-small text-ink-soft">Appearance</span>
            <ThemeToggle />
          </div>
        )}
      </div>
    </>
  );
};
