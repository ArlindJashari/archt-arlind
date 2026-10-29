import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../cn";
import { Text } from "./Text";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Pinned under the scrolling body: the drawer's actions. */
  footer?: ReactNode;
  className?: string;
}

/**
 * A panel that slides in from the right edge over a scrim (filters, details). Closes on Escape, on the scrim
 * and on its close button; focus moves into it on open and returns to the opener on close.
 */
export const Drawer = ({ open, onClose, title, children, footer, className }: DrawerProps) => {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = overflow;
      opener?.focus();
    };
  }, [open, onClose]);

  return createPortal(
    <div aria-hidden={!open} {...{ inert: open ? undefined : "" }} className={cn("fixed inset-0 z-overlay", !open && "pointer-events-none")}>
      <div onClick={onClose} className={cn("absolute inset-0 bg-deep/40 transition-opacity duration-slow ease-ds-out", open ? "opacity-100" : "opacity-0")} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-canvas text-ink outline-none transition-transform duration-slow ease-ds-out",
          open ? "translate-x-0" : "translate-x-full",
          className
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-ink/10 px-6">
          <Text variant="title" as="h2">
            {title}
          </Text>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 flex size-10 items-center justify-center rounded-full transition-colors duration-base hover:bg-ink/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
        {footer && <div className="flex shrink-0 items-center justify-between gap-3 border-t border-ink/10 px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};
