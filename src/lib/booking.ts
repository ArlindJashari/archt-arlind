import { differenceInCalendarDays, format } from "date-fns";
import type { Villa } from "@/data/villas";
import { OFF_SEASON_DISCOUNT, isLowSeason } from "@/lib/search";

/**
 * A stay's price, as the villa page's booking bar shows it. Villas publish a weekly rate; a stay is priced by
 * the night from it, and a stay that starts in the house's quiet season is at the off-season rate.
 */

export interface Stay {
  from?: Date;
  to?: Date;
  guests: number;
}

export interface Quote {
  nights: number;
  /** The total for the stay at the weekly rate, before any off-season saving. */
  full: number;
  /** What the stay costs. */
  total: number;
  /** The stay starts in the quiet season. */
  offSeason: boolean;
}

export const nightsOf = ({ from, to }: Pick<Stay, "from" | "to">) => (from && to ? Math.max(0, differenceInCalendarDays(to, from)) : 0);

/** Nothing to price until both dates are set (and the villa has a published rate). */
export const quote = (villa: Villa, stay: Pick<Stay, "from" | "to">): Quote | null => {
  const nights = nightsOf(stay);
  if (!villa.priceFrom || !nights || !stay.from) return null;
  const full = Math.round((villa.priceFrom / 7) * nights);
  const offSeason = isLowSeason(villa, stay.from.getMonth() + 1);
  return { nights, full, total: offSeason ? Math.round(full * (1 - OFF_SEASON_DISCOUNT)) : full, offSeason };
};

/** "12 Jul – 19 Jul", or with the year when the stay runs into the next one. */
export const stayLabel = ({ from, to }: Pick<Stay, "from" | "to">) => {
  if (!from) return "";
  if (!to) return format(from, "d MMM");
  const year = from.getFullYear() !== to.getFullYear() ? " yyyy" : "";
  return `${format(from, `d MMM${year}`)} – ${format(to, `d MMM${year}`)}`;
};

/** The event the villa page's booking bar listens for: "book a stay" anywhere opens its calendar. */
export const BOOK_EVENT = "archtaste:book";
export const openBooking = () => window.dispatchEvent(new Event(BOOK_EVENT));

/** The stay as the Contact page reads it: ?villa=…&from=yyyy-MM-dd&to=yyyy-MM-dd&guests=n. */
export const bookingHref = (villa: Villa, stay: Stay) => {
  const params = new URLSearchParams({ villa: villa.id, guests: String(stay.guests) });
  if (stay.from) params.set("from", format(stay.from, "yyyy-MM-dd"));
  if (stay.to) params.set("to", format(stay.to, "yyyy-MM-dd"));
  return `/contact?${params}`;
};
