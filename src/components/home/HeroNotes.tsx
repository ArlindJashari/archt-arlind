import { Text, cn } from "@/design-system";

/**
 * One quiet line under the hero's prompt: the line takes anything, or a tap starts a few questions. An italic serif
 * caption between two hairlines, centred at every width.
 *
 * It takes its own room in the flow, so it never slips under the vibe photographs. It arrives after the prompt and
 * gives its room back as soon as the prompt is touched.
 */
export const HeroNotes = ({ show }: { show: boolean }) => (
  <div aria-hidden className={cn("pointer-events-none flex justify-center px-6", show ? "mt-[calc(14*var(--ds-u))]" : "hidden")}>
    <div className="flex animate-fade-in items-center gap-4 opacity-0 [animation-delay:1.4s] [animation-fill-mode:forwards]">
      <span className="h-px w-8 bg-ink/25 sm:w-14" />
      <Text as="p" variant="small" tone="soft" className="text-center font-serif italic">
        Type anything, or tap for a few questions
      </Text>
      <span className="h-px w-8 bg-ink/25 sm:w-14" />
    </div>
  </div>
);
