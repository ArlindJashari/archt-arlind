import { Mic, Square } from "lucide-react";
import { cn } from "@/design-system";

/**
 * The hero's microphone: a pill under the line, its icon in a solid ink circle so it reads at a glance as the
 * other way in ("Say it instead"). While listening it says so, the circle shows stop, and a soft ring pulses
 * around it, so the guest always knows the microphone is open and how to close it.
 */
export const HeroVoice = ({ show, listening, problem, onToggle }: { show: boolean; listening: boolean; problem?: string; onToggle: () => void }) => (
  // Part of the search: pressing it never closes the panel as a press outside would.
  // Set well clear of the line's hairline (which sits 10 board pixels under the line).
  <div data-hero-search className={cn("flex flex-col items-center gap-2", show ? "mt-[calc(22*var(--ds-u))]" : "hidden")}>
    <button
      type="button"
      // Pressing it keeps the line's focus (and its panel) where they are.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onToggle}
      aria-pressed={listening}
      aria-label={listening ? "Stop listening" : "Say it instead"}
      className={cn(
        "inline-flex animate-fade-in items-center gap-1.5 border py-0.5 pl-0.5 pr-3 text-caption transition-colors duration-base ease-ds-out",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        listening ? "border-ink bg-ink text-canvas" : "border-ink/15 text-ink hover:border-ink/40"
      )}
    >
      <span className={cn("relative flex size-6 items-center justify-center", listening ? "bg-canvas text-ink" : "bg-ink text-canvas")}>
        {listening && <span aria-hidden className="absolute inset-0 rounded-full bg-canvas/40 motion-safe:animate-ping" />}
        {listening ? <Square className="relative size-2.5 fill-current" /> : <Mic className="size-3.5" />}
      </span>
      <span aria-live="polite">{listening ? "Listening… tap to stop" : "Say it instead"}</span>
    </button>
    <p role="alert" className="text-center text-caption text-danger empty:hidden">
      {listening ? "" : problem}
    </p>
  </div>
);
