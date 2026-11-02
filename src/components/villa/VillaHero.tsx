import { askLink } from "@/lib/features";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Images, Users } from "lucide-react";
import type { Villa } from "@/data/villas";
import { bookingHref, openBooking, stayLabel, stayPhase, type Stay } from "@/lib/booking";
import { Button, Text, cn } from "@/design-system";

/**
 * The villa page's opening: the house itself, full screen, its photograph left clear, with everything anchored to
 * the foot. Bottom left, in the homepage's type (sentence case, light, tight): the kind of house and its place, its
 * name large, one short paragraph, and the facts on one line with the photographs. Bottom right, lined up with
 * them, and a row of the house's own photographs to open. Bottom right, the card with the rate, the dates and an inquiry (on narrower screens, "Check availability" stands in for
 * it). Each fact is said once.
 */

/**
 * The villa's own photographs, a peek right in the hero: a few thumbnails that each open the viewer on that
 * photograph, the last one veiled with how many more there are ("+34") and opening on the next. Fewer on phones.
 */
const PhotoThumbs = ({ photos, name, onOpen }: { photos: string[]; name: string; onOpen: (index: number) => void }) => {
  const shown = photos.slice(0, 5);
  const more = photos.length - shown.length;
  return (
    <ul className="mt-6 flex items-center gap-2" aria-label={`Photos of ${name}`}>
      {shown.map((src, i) => {
        const last = i === shown.length - 1 && more > 0;
        return (
          <li key={src} className={cn(i >= 3 && !last && "max-sm:hidden")}>
            <button
              type="button"
              onClick={() => onOpen(i)}
              aria-label={last ? `See all ${photos.length} photos` : `Open photo ${i + 1} of ${photos.length}`}
              className="group relative block h-12 w-16 overflow-hidden rounded-chip ring-1 ring-on-image/30 transition duration-base ease-ds-out hover:-translate-y-0.5 hover:ring-on-image focus-visible:ring-2 focus-visible:ring-on-image md:h-14 md:w-20"
            >
              <img src={src} alt="" loading="lazy" className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-110" />
              {last && (
                <span className="absolute inset-0 flex items-center justify-center bg-night/60 text-small font-semibold backdrop-blur-[2px] transition-colors duration-base group-hover:bg-night/45">
                  {/* The photographs not yet seen: one more on phones, where the fourth thumbnail is hidden. */}
                  <span className="sm:hidden">+{more + (shown.length > 4 ? 2 : 1)}</span>
                  <span className="max-sm:hidden">+{more + 1}</span>
                </span>
              )}
            </button>
          </li>
        );
      })}
      <li>
        <button type="button" onClick={() => onOpen(0)} className="ml-2 flex items-center gap-1.5 text-small font-semibold underline-offset-4 hover:underline">
          <Images className="size-4" />
          All {photos.length}
          <span className="sr-only"> photos</span>
        </button>
      </li>
    </ul>
  );
};

export const VillaHero = ({ villa, photo, photos, onPhotos, stay, requested }: { villa: Villa; photo: string; photos: string[]; onPhotos: (index: number) => void; stay: Stay; requested: Stay | null }) => {
  const facts = [`${villa.guests} guests`, `${villa.bedrooms} bedrooms`];
  // The card shows the stay as planned so far: with both dates, "Book now" sends it rather than asking again;
  // once sent, it says so.
  const phase = stayPhase(stay, requested);

  return (
    // The whole screen, edge to edge, running up under the transparent navbar.
    <section className="-mt-[var(--ds-nav-h)] bg-night">
      <div className="relative isolate flex flex-col overflow-hidden text-on-image" style={{ height: "100svh", minHeight: "42rem" }}>
        <img src={photo} alt={villa.name} className="absolute inset-0 -z-20 size-full object-cover motion-safe:animate-ds-drift" />
        {/* A touch of shade under the navbar; the foot darkens for the words and melts into the page below. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-night/40 via-transparent via-35% to-night" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-night/50 via-night/10 to-transparent" />

        <div className="mt-auto flex items-end justify-between gap-10 px-gutter pb-28 lg:pb-12">
          <div className="max-w-2xl animate-ds-rise">
            <Text as="p" variant="small" weight="semibold" tone="inherit" className="opacity-80">
              {villa.archetype} in {villa.location}
            </Text>
            <Text as="h1" variant="display-xl" weight="light" tone="inherit" balance className="mt-3" style={{ lineHeight: 1.02, letterSpacing: "-0.03em" }}>
              {villa.name}
            </Text>
            <Text as="p" variant="body" tone="inherit" className="mt-5 max-w-md leading-relaxed opacity-85">
              {villa.feelsLike}
            </Text>

            {/* The facts on one quiet line. The price shows here only where there is no card to carry it. */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-small font-semibold">
              {facts.map((f) => (
                <span key={f} className="opacity-80">
                  {f}
                </span>
              ))}
              {villa.priceFrom && <span className="opacity-80 lg:hidden">from €{villa.priceFrom.toLocaleString()} a week</span>}
            </div>

            {photos.length > 1 && <PhotoThumbs photos={photos} name={villa.name} onOpen={onPhotos} />}

            <Button variant="inverse" shape="pill" onClick={openBooking} className="mt-6 lg:hidden">
              Check availability
              <ArrowUpRight className="size-4" />
            </Button>
          </div>

          {/* The rate card, in the site's own style: a canvas card, the search's pills, the primary and outline buttons. */}
          <aside className="hidden w-80 shrink-0 animate-ds-rise flex-col gap-4 rounded-card bg-canvas p-5 text-ink shadow-float lg:flex" style={{ animationDelay: "90ms" }}>
            <div>
              <Text as="p" variant="caption" tone="soft">
                Check rates
              </Text>
              <Text as="p" variant="title" weight="semibold" className="mt-1 tabular-nums">
                {villa.priceFrom ? (
                  <>
                    From €{villa.priceFrom.toLocaleString()}
                    <span className="text-small font-normal text-ink-soft"> / week</span>
                  </>
                ) : (
                  "Price on request"
                )}
              </Text>
            </div>

            {/* The dates and who is coming, as the search's pills: both open the booking calendar. */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={openBooking}
                className="flex h-11 items-center gap-3 rounded-full border border-ink/15 px-4 text-left text-small transition-colors duration-base ease-ds-out hover:border-ink/40"
              >
                <CalendarDays className="size-4 shrink-0 text-ink-soft" />
                <span className="text-ink-soft">Dates</span>
                <span className="ml-auto font-semibold">{stayLabel(stay) || "Add dates"}</span>
              </button>
              <button
                type="button"
                onClick={openBooking}
                className="flex h-11 items-center gap-3 rounded-full border border-ink/15 px-4 text-left text-small transition-colors duration-base ease-ds-out hover:border-ink/40"
              >
                <Users className="size-4 shrink-0 text-ink-soft" />
                <span className="text-ink-soft">Guests</span>
                <span className="ml-auto font-semibold">
                  {stay.guests} {stay.guests === 1 ? "guest" : "guests"}
                </span>
              </button>
            </div>

            {phase === "requested" ? (
              <Text as="p" variant="small" weight="semibold" className="flex h-11 items-center justify-center gap-2 rounded-full bg-ink/5">
                <Check className="size-4" />
                Request sent
              </Text>
            ) : phase === "dated" ? (
              <Button asChild shape="pill" className="w-full justify-center">
                <Link to={bookingHref(villa, stay)}>
                  Send your request
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            ) : (
              <Button shape="pill" onClick={openBooking} className="w-full justify-center">
                Book now
                <ArrowRight className="size-4" />
              </Button>
            )}
            <Button asChild shape="pill" variant="outline" className="w-full justify-center">
              <Link to={`/contact?villa=${villa.id}`}>Make an inquiry</Link>
            </Button>
            <Text as="p" variant="caption" tone="soft" className="text-center">
              Or{" "}
              <Link to={askLink.to} className="font-medium text-ink underline-offset-4 hover:underline">
                {askLink.label.toLowerCase()}
              </Link>
            </Text>
          </aside>
        </div>
      </div>
    </section>
  );
};
