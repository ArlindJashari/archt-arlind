import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../cn";

export interface BottomSheetProps {
  onClose: () => void;
  title: string;
  /** The quiet word on the right of the head; dim when there is nothing to clear. */
  onClear?: () => void;
  canClear?: boolean;
  children: ReactNode;
  /** Pinned under the scrolling body. */
  footer: ReactNode;
}

/**
 * The phone's sheet from the bottom, after Unsplash's "Filter & Sort" (a centred dialog from `md`): a handle, close and clear beside a centred
 * title, a scrolling body and a pinned action. Mounted while open; closes on Escape, the scrim and the cross.
 */
export const BottomSheet = ({ onClose, title, onClear, canClear, children, footer }: BottomSheetProps) => {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const root = document.documentElement;
    const opener = document.activeElement as HTMLElement | null;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    root.dataset.menuOpen = "";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = overflow;
      delete root.dataset.menuOpen;
      opener?.focus();
    };
  }, []);

  const corner = "flex min-h-11 min-w-11 items-center text-body disabled:opacity-30";

  return createPortal(
    <div className="fixed inset-0 z-overlay flex flex-col justify-end md:items-center md:justify-center">
      <div onClick={onClose} className="absolute inset-0 animate-fade-in bg-night/40" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative flex max-h-[90dvh] w-full animate-ds-rise flex-col rounded-t-sheet bg-canvas text-ink outline-none md:max-h-[85dvh] md:max-w-lg md:rounded-sheet"
      >
        <span aria-hidden className="mx-auto mt-2 h-1 w-12 shrink-0 rounded-pill bg-ink/20 md:hidden" />
        <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center px-4 py-2">
          <button type="button" onClick={onClose} aria-label="Close" className={corner}>
            <X className="size-6" strokeWidth={1.5} />
          </button>
          <h2 className="font-sans text-body font-semibold">{title}</h2>
          {onClear && (
            <button type="button" onClick={onClear} disabled={!canClear} className={cn(corner, "justify-self-end")}>
              Clear
            </button>
          )}
        </div>
        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-2">
          {children}
        </div>
        <div className="shrink-0 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>
      </div>
    </div>,
    document.body
  );
};

/** A named group of choices inside the sheet. */
export const SheetSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="py-3">
    <h3 className="mb-3 font-sans text-body">{title}</h3>
    <div className="flex flex-wrap gap-2">{children}</div>
  </section>
);

/** A 44px pill: filled in ink when chosen, softly filled otherwise, dim when it would leave nothing. */
export const SheetChip = ({ pressed, empty, onClick, children }: { pressed: boolean; empty?: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onClick}
    className={cn(
      "inline-flex h-11 min-w-14 items-center justify-center rounded-pill px-4 text-small transition-colors duration-fast",
      pressed ? "bg-ink font-semibold text-canvas" : "bg-ink/[0.06]",
      empty && !pressed && "text-ink-subtle"
    )}
  >
    {children}
  </button>
);
