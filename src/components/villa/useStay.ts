import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { DateRange } from "react-day-picker";
import type { Villa } from "@/data/villas";
import { loadStay, requestedStay, saveStay, type Stay } from "@/lib/booking";

export interface StayState {
  range: DateRange | undefined;
  setRange: (range: DateRange | undefined) => void;
  guests: number;
  setGuests: (guests: number) => void;
  stay: Stay;
  requested: Stay | null;
}

const parseLocalDate = (value: string | null): Date | undefined => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day ? parsed : undefined;
};

export const useStay = (villa: Villa | undefined): StayState => {
  const id = villa?.id ?? "";
  const [searchParams] = useSearchParams();
  const [saved] = useState(() => {
    const stored = loadStay(id);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const savedStay = stored?.from && stored.from < today ? { guests: stored.guests } : stored;
    const requestedDate = parseLocalDate(searchParams.get("when"));
    const validRequestedDate = requestedDate && requestedDate >= today ? requestedDate : undefined;
    const requestedGuests = Number(searchParams.get("guests"));
    const validRequestedGuests = Number.isInteger(requestedGuests) && requestedGuests > 0
      ? Math.min(requestedGuests, villa?.guests ?? requestedGuests)
      : undefined;
    return {
      range: validRequestedDate ? { from: validRequestedDate, to: undefined } : savedStay?.from ? { from: savedStay.from, to: savedStay.to } : undefined,
      guests: validRequestedGuests ?? savedStay?.guests ?? Math.min(2, villa?.guests ?? 2),
    };
  });
  const [range, setRange] = useState<DateRange | undefined>(saved.range);
  const [guests, setGuests] = useState(saved.guests);
  const [requested] = useState(() => requestedStay(id));

  const stay = { from: range?.from, to: range?.to, guests };
  useEffect(() => {
    if (id) saveStay(id, { from: range?.from, to: range?.to, guests });
  }, [id, range, guests]);

  return { range, setRange, guests, setGuests, stay, requested };
};
