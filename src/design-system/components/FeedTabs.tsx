import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../cn";

export interface FeedTab {
  label: string;
  to: string;
  active?: boolean;
  icon?: ReactNode;
}

/** A single line of tabs that scrolls sideways, the current one in full ink and underlined. */
export const FeedTabs = ({ tabs, label, className }: { tabs: FeedTab[]; label: string; className?: string }) => {
  const nav = useRef<HTMLElement>(null);
  const current = tabs.find((t) => t.active)?.to;
  // The current tab is brought into view (sideways only, the page stays put).
  useEffect(() => {
    const el = nav.current;
    const tab = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && tab) el.scrollLeft = tab.offsetLeft - (el.clientWidth - tab.clientWidth) / 2;
  }, [current]);

  return (
    <nav ref={nav} aria-label={label} data-lenis-prevent className={cn("no-scrollbar relative flex h-12 gap-6 overflow-x-auto overflow-y-hidden overscroll-x-contain px-gutter", className)}>
      {tabs.map((t) => (
        <Link
          key={t.to}
          to={t.to}
          aria-current={t.active ? "page" : undefined}
          className={cn(
            "relative flex shrink-0 items-center text-body transition-colors duration-fast",
            t.active ? "font-semibold text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-current" : "font-medium text-ink-soft"
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
};
