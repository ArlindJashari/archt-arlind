import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../cn";
import { Text } from "./Text";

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
 * Soho-styled filter sheet (anchored to the bottom on phones, centred modal from `md`): square 0px corners,
 * Cardo serif title, hairline dividers, scrolling body and a pinned action footer. Closes on Escape, scrim and close button.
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

  const corner =
    "flex min-h-11 min-w-11 items-center text-small text-ink transition-opacity duration-fast hover:opacity-60 disabled:pointer-events-none disabled:opacity-30 " +
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

  return createPortal(
    <div className="fixed inset-0 z-overlay flex flex-col justify-end md:items-center md:justify-center md:p-6">
      <div onClick={onClose} className="absolute inset-0 animate-fade-in bg-night/45" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative flex max-h-[90dvh] w-full animate-ds-rise flex-col rounded-sheet border border-ink/15 bg-canvas text-ink shadow-float outline-none md:max-h-[85dvh] md:max-w-lg"
      >
        <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-ink/10 px-6 py-2.5">
          <button type="button" onClick={onClose} aria-label="Close" className={cn(corner, "-ml-2 justify-self-start")}>
            <X className="size-5" strokeWidth={1.5} />
          </button>
          <Text as="h2" variant="title">
            {title}
          </Text>
          {onClear ? (
            <button type="button" onClick={onClear} disabled={!canClear} className={cn(corner, "-mr-2 justify-self-end px-2 underline-offset-4 hover:underline")}>
              Clear
            </button>
          ) : (
            <span aria-hidden />
          )}
        </div>
        <div data-lenis-prevent className="min-h-0 flex-1 divide-y divide-ink/10 overflow-y-auto overscroll-contain px-6">
          {children}
        </div>
        <div className="shrink-0 border-t border-ink/10 px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>
      </div>
    </div>,
    document.body
  );
};

/** A named group of choices inside the sheet. */
const sheetColumns = { 2: "grid-cols-2", 4: "grid-cols-2 md:grid-cols-4", 6: "grid-cols-6" };

export const SheetSection = ({ title, icon, columns, children }: { title: string; icon?: ReactNode; /** Equal-width grid instead of a wrapping row (4 is two-up on phones). */ columns?: keyof typeof sheetColumns; children: ReactNode }) => (
  <section className="py-4">
    <h3 className="mb-3 flex items-center gap-2 font-sans text-small font-medium text-ink">
      {icon && <span className="shrink-0 text-ink-soft" aria-hidden>{icon}</span>}
      <span>{title}</span>
    </h3>
    <div className={cn("gap-2", columns ? `grid ${sheetColumns[columns]} [&>*]:min-w-0 [&>*]:px-2` : "flex flex-wrap")}>{children}</div>
  </section>
);

/** A square Soho filter chip: filled in ink when chosen, hairline border otherwise, muted when it would leave nothing. */
export const SheetChip = ({ pressed, empty, onClick, children }: { pressed: boolean; empty?: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onClick}
    className={cn(
      "inline-flex min-h-11 min-w-12 items-center justify-center rounded-control border px-4 py-2 text-center text-small leading-snug transition-colors duration-fast",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      pressed
        ? "border-ink bg-ink font-semibold text-canvas"
        : empty
          ? "border-ink/10 bg-transparent text-ink-subtle hover:border-ink/25"
          : "border-ink/15 bg-transparent text-ink hover:border-ink/40"
    )}
  >
    {children}
  </button>
);
