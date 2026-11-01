import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "../cn";
import { Text } from "./Text";

export interface LightboxPhoto {
  src: string;
  caption?: string;
}

export interface LightboxProps {
  photos: LightboxPhoto[];
  /** The photo shown; null closes the lightbox. */
  index: number | null;
  onIndex: (index: number | null) => void;
  /** Read out with the counter, e.g. the villa's name. */
  label: string;
}

const control = cn(
  "flex size-11 items-center justify-center rounded-full bg-on-deep/10 text-on-deep transition-colors duration-base ease-ds-out hover:bg-on-deep/20",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-deep"
);

/**
 * Full-screen photo viewer on the deep surface: arrows and keys step through, a strip of thumbnails along the foot
 * jumps to any photo, Escape closes.
 */
export const Lightbox = ({ photos, index, onIndex, label }: LightboxProps) => {
  const open = index !== null;
  const count = photos.length;
  const strip = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const step = (dir: number) => onIndex(((index ?? 0) + dir + count) % count);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onIndex(null);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = overflow;
    };
  }, [open, index, count, onIndex]);

  // Keep the lit thumbnail in the middle of the strip as the photos change.
  useEffect(() => {
    if (index === null) return;
    const thumb = strip.current?.children[index] as HTMLElement | undefined;
    thumb?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  if (!open) return null;
  const photo = photos[index];

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${label} photos`} className="fixed inset-0 z-overlay flex animate-fade-in flex-col bg-deep text-on-deep">
      <div className="flex h-16 shrink-0 items-center justify-between px-4 md:px-6">
        <Text variant="small" tone="inverse" aria-live="polite">
          {index + 1} / {count}
        </Text>
        <button type="button" onClick={() => onIndex(null)} aria-label="Close photos" className={control}>
          <X className="size-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20">
        <img key={photo.src} src={photo.src} alt={photo.caption ?? ""} className="max-h-full max-w-full animate-ds-rise rounded-tile object-contain" />
        {count > 1 && (
          <>
            <button type="button" onClick={() => onIndex((index - 1 + count) % count)} aria-label="Previous photo" className={cn(control, "absolute left-3 top-1/2 -translate-y-1/2 md:left-6")}>
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => onIndex((index + 1) % count)} aria-label="Next photo" className={cn(control, "absolute right-3 top-1/2 -translate-y-1/2 md:right-6")}>
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      <div className="flex min-h-12 shrink-0 items-center justify-center px-6 pt-3 text-center">
        {photo.caption && (
          <Text variant="small" tone="inverse">
            {photo.caption}
          </Text>
        )}
      </div>

      {/* Every photo, small, along the foot: the one shown is lit and kept in view; the others jump straight to.
          Centred while it fits, scrolling sideways once it doesn't. */}
      {count > 1 && (
        <div className="shrink-0 overflow-x-auto px-4 pb-5 pt-2 [scrollbar-width:none] md:px-6">
          <ul ref={strip} aria-label="All photos" className="mx-auto flex w-max gap-2 p-1">
            {photos.map((p, i) => (
              <li key={p.src} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onIndex(i)}
                  aria-label={`Photo ${i + 1} of ${count}`}
                  aria-current={i === index ? "true" : undefined}
                  className={cn(
                    "block h-14 w-20 overflow-hidden rounded-chip ring-offset-2 ring-offset-deep transition duration-base ease-ds-out md:h-16 md:w-24",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-deep",
                    i === index ? "opacity-100 ring-2 ring-on-deep" : "opacity-40 hover:opacity-80"
                  )}
                >
                  <img src={p.src} alt="" loading="lazy" className="size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>,
    document.body
  );
};
