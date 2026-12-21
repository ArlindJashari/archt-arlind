import { Images } from "lucide-react";
import type { Villa } from "@/data/villas";
import { Text } from "@/design-system";

/**
 * The villa page's opening, after a Soho Home house page: a wide photograph, half as tall as the screen is wide,
 * with the kind of house and its name centred at its foot.
 */
export const VillaHero = ({ villa, photo, count, onPhotos }: { villa: Villa; photo: string; count: number; onPhotos: () => void }) => (
  <section className="relative isolate flex h-[50vw] max-h-[80svh] min-h-[28rem] flex-col justify-end overflow-hidden text-on-image">
    <img src={photo} alt={villa.name} className="absolute inset-0 -z-20 size-full object-cover" />
    <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-night/60 to-transparent" />
    <div className="px-gutter pb-12 text-center max-md:pb-20">
      <Text as="p" variant="title" tone="inherit" className="font-sans">
        {villa.archetype} in {villa.location}
      </Text>
      <Text as="h1" variant="headline" tone="inherit" balance className="mt-2">
        {villa.name}
      </Text>
    </div>
    {count > 1 && (
      <button
        type="button"
        onClick={onPhotos}
        className="absolute bottom-5 right-gutter inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-control border border-ink/15 bg-canvas px-4 text-small font-medium text-ink shadow-sm transition-colors duration-fast hover:bg-canvas-sunk focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-image max-md:right-1/2 max-md:translate-x-1/2"
      >
        <Images className="size-4 shrink-0" strokeWidth={1.5} />
        All {count} photos
      </button>
    )}
  </section>
);
