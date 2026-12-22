import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../cn";
import type { FeedTab } from "./FeedTabs";

/**
 * One line of chips after Airbnb's category row, square-cornered like the rest of the site: an optional lead (the Filters button) and a divider, then
 * a chip per link, the current one in ink. The lead stays put while the chips scroll sideways (never up or down).
 * Sticks under the header (`docked`: it is part of the header already, a phone's).
 */
export const ChipRow = ({
  chips,
  label,
  lead,
  docked,
  tone = "canvas",
  className,
}: {
  chips: FeedTab[];
  label: string;
  lead?: ReactNode;
  /** Inside the fixed header (phone), not sticking by itself. */
  docked?: boolean;
  /** Surface behind the row: "sunk" matches the pale-stone header zone on Collections. */
  tone?: "canvas" | "sunk";
  className?: string;
}) => {
  const scroller = useRef<HTMLElement>(null);
  const current = chips.find((c) => c.active)?.to;
  // The current chip is brought into view (sideways only, the page stays put).
  useEffect(() => {
    const el = scroller.current;
    const chip = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && chip) el.scrollLeft = chip.offsetLeft - (el.clientWidth - chip.clientWidth) / 2;
  }, [current]);

  return (
    <div
      className={cn(
        "flex items-center",
        // Without a lead the chips scroll to the screen's edge, so the inset sits inside the scroller.
        lead && "pl-gutter",
        docked ? "pb-3 pt-1" : "py-3",
        tone === "sunk" ? "bg-canvas-sunk" : "bg-canvas",
        !docked && "sticky top-[var(--ds-nav-h)] z-20",
        !docked && tone === "sunk" && "border-b border-ink/10",
        className
      )}
    >
      {/* The lead stays put; only the chips scroll. */}
      {lead && (
        <>
          {lead}
          <span aria-hidden className="mx-3 h-6 w-px shrink-0 bg-ink/15" />
        </>
      )}
      <nav ref={scroller} aria-label={label} data-lenis-prevent className="no-scrollbar relative min-w-0 flex-1 overflow-x-auto overflow-y-hidden overscroll-x-contain">
        <div className={cn("flex w-max min-w-full items-center gap-2 pr-gutter", !lead && "pl-gutter")}>
          {chips.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              aria-current={c.active ? "page" : undefined}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 border px-5 text-small transition-colors duration-fast",
                c.active
                  ? "border-ink bg-ink font-semibold text-canvas"
                  : tone === "sunk"
                    ? "border-ink/15 bg-canvas hover:border-ink/40"
                    : "border-ink/15 hover:border-ink/40"
              )}
            >
              {c.icon}
              {c.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
};
