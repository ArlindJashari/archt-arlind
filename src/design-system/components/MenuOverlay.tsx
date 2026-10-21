import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { cn } from "../cn";
import { Logo } from "./Logo";

export interface MenuOverlayItem {
  key: string;
  label: string;
  to: string;
  /** Rendered in parentheses after the label, e.g. Saved (4). */
  count?: number;
}

export interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  items: MenuOverlayItem[];
  /** Key of the current page; it gets the cream pill. */
  activeKey?: string;
  /** Image URLs shown as cropped tiles either side of the list. */
  tiles?: { left: string[]; right: string[] };
  /** Cover the viewport (default) or fill the nearest positioned parent. */
  placement?: "fixed" | "absolute";
  className?: string;
}

/** Full-surface navigation on the deep colour. Large semibold items, cream pill on the active one. */
export const MenuOverlay = ({ open, onClose, items, activeKey, tiles, placement = "fixed", className }: MenuOverlayProps) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const strip = (urls: string[], side: "left" | "right") => (
    <div className={cn("hidden items-center gap-3 overflow-hidden md:flex", side === "left" ? "justify-end" : "justify-start")} aria-hidden="true">
      {urls.map((src) => (
        <img key={src} src={src} alt="" className="aspect-square w-[clamp(96px,12vw,200px)] shrink-0 rounded-tile object-cover" />
      ))}
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className={cn(
        "inset-0 z-overlay flex flex-col bg-deep text-on-deep animate-ds-rise",
        placement === "fixed" ? "fixed" : "absolute",
        className
      )}
    >
      <header className="flex h-16 shrink-0 items-center justify-between px-gutter md:h-20">
        <Link to="/" onClick={onClose} aria-label="archtaste home">
          <Logo />
        </Link>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close menu" className="-mr-2 grid size-10 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-on-deep">
          <X className="size-5" strokeWidth={1.5} />
        </button>
      </header>

      <div className="relative grid flex-1 grid-cols-1 items-center md:grid-cols-[1fr_auto_1fr]">
        {tiles && strip(tiles.left, "left")}
        <nav aria-label="Main" className="flex flex-col items-center px-6 text-center">
          {items.map((item) => {
            const active = item.key === activeKey;
            return (
              <Link
                key={item.key}
                to={item.to}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-control px-4 py-0.5 text-menu transition-colors duration-base ease-ds-out",
                  active ? "bg-canvas text-ink" : "hover:bg-on-deep/10"
                )}
              >
                {item.label}
                {item.count !== undefined && ` (${item.count})`}
              </Link>
            );
          })}
        </nav>
        {tiles && strip(tiles.right, "right")}
      </div>
    </div>
  );
};
