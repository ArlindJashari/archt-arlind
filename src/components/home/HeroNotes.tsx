import { HandNote, cn } from "@/design-system";

/**
 * One note scribbled under the hero's line, with a drawn arrow curling up to it: the line takes anything, or a tap
 * starts a few questions. Centred under the line at every width, in grey handwriting, a little tilted (the shared
 * HandNote, so it reads like every other note on the site).
 *
 * It takes its own room in the flow rather than floating in the gap under the line: that gap is sized in the
 * hero's board unit and, at many widths, is shorter than the note and its arrow, so a floating note slipped under
 * the vibe photographs. Here it pushes them down by its own height instead, at every size. It arrives after the
 * line and gives its room back as soon as the line is touched (the search takes over the space then anyway).
 */
export const HeroNotes = ({ show }: { show: boolean }) => (
  <div aria-hidden className={cn("pointer-events-none flex justify-center", show ? "mt-[calc(8*var(--ds-u))]" : "hidden")}>
    {/* The arrow rises from the start of the words toward the line. */}
    <HandNote arrow="up-right" arrowFirst turn={-3} className="animate-fade-in opacity-0 [animation-delay:1.4s] [animation-fill-mode:forwards]">
      type anything, or tap for a few questions
    </HandNote>
  </div>
);
