import type { Vibe } from "@/data/vibes";
import { Text } from "@/design-system";

/** The vibe: a strip of moments ("Stars, and nothing else") for a feeling, scrolling sideways, before the houses. */
export const VibeStrip = ({ vibes, title, className }: { vibes: Vibe[]; title?: string; className?: string }) => (
  <div role="group" aria-label={title ?? "The vibe"} className={className}>
    {title && (
      <Text variant="title" className="mb-4 animate-ds-rise">
        {title}
      </Text>
    )}
    <div className="no-scrollbar -mx-2 flex gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-2 lg:gap-4">
      {vibes.map((v, i) => (
        <figure key={v.id} className="w-36 shrink-0 animate-ds-rise sm:w-44 lg:w-52" style={{ animationDelay: `${i * 50}ms` }}>
          <div className="aspect-[3/4] overflow-hidden rounded-tile bg-canvas-sunk">
            <img src={v.src} alt="" loading="lazy" className="size-full object-cover" style={{ objectPosition: v.pos }} />
          </div>
          <Text as="figcaption" variant="caption" tone="soft" className="mt-2 truncate">
            {v.title}
          </Text>
        </figure>
      ))}
    </div>
  </div>
);
