import { Link, useLocation } from "react-router-dom";
import { LayoutGrid, Menu, Search, Sparkles } from "lucide-react";
import { cn } from "@/design-system";

const items = [
  { to: "/", label: "Explore", icon: Search },
  { to: "/collections", label: "Collections", icon: LayoutGrid },
  { to: "/quiz/play", label: "Quiz", icon: Sparkles },
];

/**
 * The phone and tablet bottom bar, after Airbnb's: an icon over a label for the main places, the current one in ink and the
 * rest quiet. The last item opens the full menu (Navbar listens for the event). Below `lg` only. Steps aside while the menu or the home search covers the page, or the keyboard is up.
 */
const BottomNav = () => {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-nav border-t border-ink/10 bg-canvas pb-[env(safe-area-inset-bottom)] lg:hidden [html[data-hero-searching]_&]:hidden [html[data-keyboard]_&]:hidden [html[data-menu-open]_&]:hidden"
    >
      <ul className="flex h-16">
        {items.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <li key={to} className="min-w-0 flex-1">
              <Link
                to={to}
                aria-current={active ? "page" : undefined}
                className={cn("flex h-full flex-col items-center justify-center gap-1 text-micro transition-colors duration-fast", active ? "font-semibold text-ink" : "text-ink-subtle")}
              >
                <Icon aria-hidden className="size-6" strokeWidth={active ? 2 : 1.5} />
                <span className="truncate">{label}</span>
              </Link>
            </li>
          );
        })}
        <li className="min-w-0 flex-1">
          <button type="button" onClick={() => window.dispatchEvent(new Event("archtaste:open-menu"))} aria-haspopup="dialog" className={cn("w-full text-ink-subtle", "flex h-full flex-col items-center justify-center gap-1 text-micro transition-colors duration-fast")}>
            <Menu aria-hidden className="size-6" strokeWidth={1.5} />
            <span className="truncate">Menu</span>
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default BottomNav;
