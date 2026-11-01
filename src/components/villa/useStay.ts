import { useEffect, useState } from "react";
import type { DateRange } from "react-day-picker";
import type { Villa } from "@/data/villas";
import { loadStay, requestedStay, saveStay, type Stay } from "@/lib/booking";

/**
 * The stay being planned on a villa's page, shared by everything that shows or changes it (the hero's card, the
 * booking bar, the invitation further down) and remembered for the visit. Also the stay a request was already
 * sent for, if one was.
 */
export interface StayState {
  range: DateRange | undefined;
  setRange: (range: DateRange | undefined) => void;
  guests: number;
  setGuests: (guests: number) => void;
  stay: Stay;
  /** The stay a request was sent for during this visit, if any. */
  requested: Stay | null;
}

// Takes the villa as found from the URL, which may be none (the page then says so; hooks still run first).
export const useStay = (villa: Villa | undefined): StayState => {
  const id = villa?.id ?? "";
  // A remembered stay whose dates have already passed is forgotten.
  const [saved] = useState(() => {
    const s = loadStay(id);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return s?.from && s.from < today ? { guests: s.guests } : s;
  });
  const [range, setRange] = useState<DateRange | undefined>(saved?.from ? { from: saved.from, to: saved.to } : undefined);
  const [guests, setGuests] = useState(saved?.guests ?? Math.min(2, villa?.guests ?? 2));
  const [requested] = useState(() => requestedStay(id));

  const stay = { from: range?.from, to: range?.to, guests };
  useEffect(() => {
    if (id) saveStay(id, { from: range?.from, to: range?.to, guests });
  }, [id, range, guests]);

  return { range, setRange, guests, setGuests, stay, requested };
};
