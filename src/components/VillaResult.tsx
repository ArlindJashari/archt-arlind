import type { ComponentPropsWithoutRef } from "react";
import { Link } from "react-router-dom";
import type { Villa } from "@/data/villas";
import { OFF_SEASON_DISCOUNT, monthNames, offSeasonPrice } from "@/lib/search";
import { FeedItem, ListingCard, Text, cn } from "@/design-system";

export interface VillaResultProps extends Omit<ComponentPropsWithoutRef<typeof Link>, "to"> {
  villa: Villa;
  /** In its quiet season this month: shown at the off-season rate. */
  offerMonth?: number;
  /** Lit by the arrow keys (the hero's search). */
  active?: boolean;
  priority?: boolean;
}

/**
 * A villa as the hero's search shows it: the photograph, then its name, place, size and price,
 * always in view. One crop for every villa, so the rows of a grid line up.
 */
export const VillaResult = ({ villa, offerMonth, active, priority, className, ...link }: VillaResultProps) => (
  <Link
    to={offerMonth ? `/villa/${villa.id}?offer=${offerMonth}` : `/villa/${villa.id}`}
    {...link}
    className={cn("group block min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink", className)}
  >
    {/* Hover, or the arrow keys, lift the photograph. */}
    <div className={cn("relative overflow-hidden rounded-tile bg-canvas-sunk", "aspect-[4/3]")}>
      <img src={villa.image} alt="" loading={priority ? "eager" : "lazy"} className={cn("size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105", active && "scale-105")} />
      {offerMonth && (
        <span className="absolute left-3 top-3 bg-ink px-2.5 py-1 text-micro font-semibold text-canvas">
          −{Math.round(OFF_SEASON_DISCOUNT * 100)}% in {monthNames[offerMonth - 1]}
        </span>
      )}
    </div>
    <Text variant="small" weight="semibold" className={cn("mt-3 truncate underline-offset-4", active && "underline")}>
      {villa.name}
    </Text>
    <Text variant="caption" tone="soft" className="truncate">
      {villa.location}, {villa.country}
    </Text>
    <Text variant="caption" tone="soft" className="truncate">
      Sleeps {villa.guests} · {villa.bedrooms} {villa.bedrooms === 1 ? "bedroom" : "bedrooms"}
    </Text>
    <Text variant="caption" className="mt-1 truncate">
      {offerMonth && villa.priceFrom ? (
        <>
          <span className="font-semibold">From </span>
          <span className="text-ink-soft line-through">€{villa.priceFrom.toLocaleString()}</span> <span className="font-semibold">€{offSeasonPrice(villa)!.toLocaleString()} / week</span>
        </>
      ) : villa.priceFrom ? (
        <span className="font-semibold">From €{villa.priceFrom.toLocaleString()} / week</span>
      ) : (
        <span className="text-ink-soft">Price on request</span>
      )}
    </Text>
  </Link>
);

/** The villa as a card of a listing page (Collections). */
export const VillaCardListing = ({ villa, priority, className, to, onClick }: { villa: Villa; priority?: boolean; className?: string; to?: string; onClick?: () => void }) => (
  <div onClick={onClick}>
  <ListingCard
    to={to ?? `/villa/${villa.id}`}
    image={villa.image}
    name={villa.name}
    line={
      villa.priceFrom ? (
        <>
          <span className="text-caption font-light">From </span>€{villa.priceFrom.toLocaleString()}
          <span className="text-caption font-light"> a week</span>
        </>
      ) : (
        "Price on request"
      )
    }
    meta={`${villa.location}, ${villa.country} · Sleeps ${villa.guests} · ${villa.bedrooms} ${villa.bedrooms === 1 ? "bedroom" : "bedrooms"}`}
    priority={priority}
    className={className}
  />
  </div>
);

/** The same villa as one entry of the phone feed. */
export const VillaFeedItem = ({ villa, priority }: { villa: Villa; priority?: boolean }) => (
  <FeedItem
    to={`/villa/${villa.id}`}
    image={villa.image}
    title={villa.name}
    subtitle={`${villa.location}, ${villa.country}`}
    meta={villa.priceFrom ? `From €${villa.priceFrom.toLocaleString()} / week` : "Price on request"}
    priority={priority}
  />
);
