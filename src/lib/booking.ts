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

/**
 * Where a guest is in planning a stay, for what the villa page invites them to do next: no dates yet ("open"), an
 * arrival only ("arriving"), both dates ("dated"), or a request already sent for this stay ("requested"; it stays
 * so until other dates are chosen).
 */
export type StayPhase = "open" | "arriving" | "dated" | "requested";

const sameStay = (a: Stay, b: Stay) => a.guests === b.guests && a.from?.getTime() === b.from?.getTime() && a.to?.getTime() === b.to?.getTime();

export const stayPhase = (stay: Stay, requested: Stay | null): StayPhase => {
  if (requested && (!stay.from || sameStay(stay, requested))) return "requested";
  if (nightsOf(stay) > 0) return "dated";
  if (stay.from) return "arriving";
  return "open";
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

// Remembered for the visit (sessionStorage): the stay being planned on each villa's page, so it survives a trip to
// the Contact page and back, and the request once it is sent, so the page can say so. Storage may be unavailable
// (a private window, blocked site data): then nothing is remembered and nothing breaks.
const read = (key: string): Stay | null => {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { from, to, guests } = JSON.parse(raw) as { from?: string; to?: string; guests: number };
    return { from: from ? new Date(from) : undefined, to: to ? new Date(to) : undefined, guests };
  } catch {
    return null;
  }
};
const write = (key: string, stay: Stay | null) => {
  try {
    if (stay) sessionStorage.setItem(key, JSON.stringify(stay));
    else sessionStorage.removeItem(key);
  } catch {
    /* not remembered */
  }
};

export const loadStay = (villaId: string) => read(`archtaste:stay:${villaId}`);
export const saveStay = (villaId: string, stay: Stay) => write(`archtaste:stay:${villaId}`, stay);
/** The stay a request was sent for, from the Contact page. */
export const requestedStay = (villaId: string) => read(`archtaste:requested:${villaId}`);
export const markRequested = (villaId: string, stay: Stay | null) => write(`archtaste:requested:${villaId}`, stay);

/** The stay as the Contact page reads it: ?villa=…&from=yyyy-MM-dd&to=yyyy-MM-dd&guests=n. */
export const bookingHref = (villa: Villa, stay: Stay, identityId?: string, source?: string, note?: string) => {
  const params = new URLSearchParams({ villa: villa.id, guests: String(stay.guests) });
  if (stay.from) params.set("from", format(stay.from, "yyyy-MM-dd"));
  if (stay.to) params.set("to", format(stay.to, "yyyy-MM-dd"));
  if (identityId) params.set("identity", identityId);
  if (source) params.set("source", source);
  if (note?.trim()) params.set("note", note.trim());
  return `/contact?${params}`;
};
