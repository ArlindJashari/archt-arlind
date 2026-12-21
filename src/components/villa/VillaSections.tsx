import type { ReactNode } from "react";
import { Text, cn } from "@/design-system";

/**
 * The villa page's sections below the hero, after a Soho Home house page: large centred sentences, a big
 * photograph with a narrow column beside it, and three photographs set at different heights.
 */

/** A sentence in the serif, large and centred, with an optional line of small copy under it. */
export const Statement = ({ children, note, className }: { children: ReactNode; note?: ReactNode; className?: string }) => (
  <section className={cn("mx-auto max-w-4xl px-gutter py-12 text-center md:py-20", className)}>
    <Text as="p" variant="lead" balance>
      {children}
    </Text>
    {note && (
      <Text as="div" variant="small" tone="soft" className="mt-6">
        {note}
      </Text>
    )}
  </section>
);

const Photo = ({ src, onOpen, className }: { src: string; onOpen: () => void; className: string }) => (
  <button type="button" onClick={onOpen} aria-label="Open photo" className={cn("block w-full overflow-hidden rounded-tile bg-canvas-sunk", className)}>
    <img src={src} alt="" loading="lazy" className="size-full object-cover" />
  </button>
);

/** A large photograph with, beside it, a column of words and a smaller photograph at its foot. */
export const Feature = ({ large, small, onOpen, children }: { large: string; small: string; onOpen: (src: string) => void; children: ReactNode }) => (
  <section className="grid gap-6 px-gutter md:grid-cols-[709fr_290fr] md:px-[10%]">
    <Photo src={large} onOpen={() => onOpen(large)} className="aspect-[4/5]" />
    <div className="flex flex-col justify-between gap-8">
      <Text as="div" variant="small" className="flex flex-col gap-4">
        {children}
      </Text>
      <Photo src={small} onOpen={() => onOpen(small)} className="aspect-[290/354]" />
    </div>
  </section>
);

const places = ["md:mt-10 aspect-[5/4]", "md:mt-24 aspect-[2/3]", "aspect-[2/3]"];

/** Three photographs at different heights. */
export const Trio = ({ photos, onOpen }: { photos: string[]; onOpen: (src: string) => void }) => (
  <section className="grid items-start gap-6 px-gutter py-12 md:grid-cols-3 md:gap-[5.5%] md:py-20">
    {photos.slice(0, 3).map((src, i) => (
      <Photo key={src} src={src} onOpen={() => onOpen(src)} className={places[i]} />
    ))}
  </section>
);
