import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, Check, Minus, Plus } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import type { StayState } from "@/components/villa/useStay";
import type { Villa } from "@/data/villas";
import { OFF_SEASON_DISCOUNT } from "@/lib/search";
import { BOOK_EVENT, bookingHref, quote, stayLabel, stayPhase } from "@/lib/booking";
import { Text, cn } from "@/design-system";

/**
 * The villa page's booking bar: fixed to the bottom of the screen, a dark glass pill with the price, the dates,
 * who is coming and "Book now". The dates open a calendar above the bar (on phones the guests sit there too).
 * "Book now" hands the stay to the Contact page, written out for the guest; without dates it asks for them first.
 * The stay itself is the page's (see useStay), so the hero's card and the invitation show the same one.
 */

const euros = (n: number) => `€${n.toLocaleString()}`;

// The calendar in the design system's colours (the shadcn default uses the old tokens).
const calendarClasses = {
  caption_label: "text-small font-semibold",
  head_cell: "w-10 text-micro font-medium uppercase text-ink-subtle",
  cell: "relative size-10 p-0 text-center text-small focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-ink/10 [&:has(.day-range-start)]:rounded-l-full [&:has(.day-range-end)]:rounded-r-full",
  day: "size-10 rounded-full p-0 font-normal transition-colors duration-fast hover:bg-ink/10 aria-selected:opacity-100",
  day_range_start: "day-range-start",
  day_selected: "bg-ink text-canvas hover:bg-ink hover:text-canvas focus:bg-ink focus:text-canvas",
  day_range_middle: "aria-selected:bg-transparent aria-selected:text-ink",
  day_today: "font-semibold underline underline-offset-4",
  day_disabled: "text-ink-ghost line-through hover:bg-transparent",
  nav_button: "flex size-8 items-center justify-center rounded-full border border-ink/15 transition-colors duration-fast hover:border-ink/40",
};

const Stepper = ({ guests, max, onChange, tone }: { guests: number; max: number; onChange: (n: number) => void; tone: "deep" | "canvas" }) => (
  <div className="flex items-center gap-1">
    <button
      type="button"
      aria-label="Fewer guests"
      disabled={guests <= 1}
      onClick={() => onChange(guests - 1)}
      className={cn("relative flex size-8 items-center justify-center rounded-full border transition-colors duration-fast after:absolute after:-inset-1 after:content-[''] disabled:opacity-30", tone === "deep" ? "border-on-deep/20 hover:border-on-deep/50" : "border-ink/15 hover:border-ink/40")}
    >
      <Minus className="size-3.5" />
    </button>
    <span key={guests} className="w-16 animate-ds-pop text-center text-small font-semibold tabular-nums">
      {guests} {guests === 1 ? "guest" : "guests"}
    </span>
    <button
      type="button"
      aria-label="More guests"
      disabled={guests >= max}
      onClick={() => onChange(guests + 1)}
      className={cn("relative flex size-8 items-center justify-center rounded-full border transition-colors duration-fast after:absolute after:-inset-1 after:content-[''] disabled:opacity-30", tone === "deep" ? "border-on-deep/20 hover:border-on-deep/50" : "border-ink/15 hover:border-ink/40")}
    >
      <Plus className="size-3.5" />
    </button>
  </div>
);

export const BookingBar = ({ villa, state }: { villa: Villa; state: StayState }) => {
  const navigate = useNavigate();
  const { range, setRange, guests, setGuests } = state;
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 768px)").matches);
  const root = useRef<HTMLDivElement>(null);

  const stay = { from: range?.from, to: range?.to, guests };
  const price = quote(villa, stay);
  const label = stayLabel(stay);

  // Two months side by side where there is room.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Wide screens: the hero has its own booking card, at the hero's foot, so the bar waits until it has scrolled away.
  const [heroCard, setHeroCard] = useState(() => window.matchMedia("(min-width: 1024px)").matches && window.scrollY < window.innerHeight * 0.85);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setHeroCard(mq.matches && window.scrollY < window.innerHeight * 0.85);
    window.addEventListener("scroll", update, { passive: true });
    mq.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      mq.removeEventListener("change", update);
    };
  }, []);
  const away = heroCard && !open;

  // The chat button moves up out of the bar's way while it is on the page.
  useEffect(() => {
    document.documentElement.setAttribute("data-booking-bar", "");
    return () => document.documentElement.removeAttribute("data-booking-bar");
  }, []);

  // "book a stay" anywhere on the page opens the calendar.
  useEffect(() => {
    const onBook = () => setOpen(true);
    window.addEventListener(BOOK_EVENT, onBook);
    return () => window.removeEventListener(BOOK_EVENT, onBook);
  }, []);

  // The calendar closes on a press outside the bar, and on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Once this stay's request is sent, the button says so and opens the dates, for a different stay.
  const sent = stayPhase(stay, state.requested) === "requested";
  const book = () => {
    if (sent || !range?.from || !range?.to) return setOpen(true);
    navigate(bookingHref(villa, stay));
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // The price: the stay's total once the dates are in, else the weekly rate.
  const priceBlock = (
    <div className="min-w-0">
      {price ? (
        <>
          <Text as="p" variant="small" weight="semibold" tone="inherit" className="truncate tabular-nums">
            {price.offSeason && <span className="mr-1.5 font-normal opacity-60 line-through">{euros(price.full)}</span>}
            {euros(price.total)}
            <span className="font-normal opacity-60"> total</span>
          </Text>
          <Text as="p" variant="caption" tone="inherit" className="truncate opacity-60">
            {price.nights} {price.nights === 1 ? "night" : "nights"}
            {price.offSeason && ` · −${Math.round(OFF_SEASON_DISCOUNT * 100)}% off-season`}
          </Text>
        </>
      ) : (
        <>
          <Text as="p" variant="small" weight="semibold" tone="inherit" className="truncate tabular-nums">
            {villa.priceFrom ? euros(villa.priceFrom) : "On request"}
            {villa.priceFrom && <span className="font-normal opacity-60"> / week</span>}
          </Text>
          <Text as="p" variant="caption" tone="inherit" className="truncate opacity-60">
            Sleeps up to {villa.guests}
          </Text>
        </>
      )}
    </div>
  );

  return (
    <div
      ref={root}
      aria-hidden={away}
      className={cn(
        "pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-nav flex justify-center transition-[opacity,transform] duration-slow ease-ds-out md:inset-x-6 md:bottom-6",
        away && "translate-y-6 opacity-0"
      )}
    >
      <div className={cn("relative w-full max-w-3xl", away ? "pointer-events-none" : "pointer-events-auto")}>
        {/* The dates (and on phones, the guests), above the bar. */}
        {/* Centred by a wrapper (the panel's rise animation owns its transform). */}
        {open && (
          <div className="absolute inset-x-0 bottom-full mb-3 flex justify-center">
          <div role="dialog" aria-label="Choose your dates" className="w-full animate-ds-rise rounded-card bg-canvas p-4 text-ink shadow-float md:w-auto md:p-6">
            <div className="mb-2 flex items-baseline justify-between gap-4 px-1">
              <Text variant="small" weight="semibold">
                {label || "When would you like to stay?"}
              </Text>
              {price && (
                <Text as="span" variant="caption" tone="soft">
                  {price.nights} {price.nights === 1 ? "night" : "nights"}
                </Text>
              )}
            </div>
            <Calendar mode="range" selected={range} onSelect={setRange} numberOfMonths={wide ? 2 : 1} disabled={{ before: today }} defaultMonth={range?.from ?? today} classNames={calendarClasses} className="p-0" />
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 pt-4 md:hidden">
              <Text variant="small" tone="soft">
                Who is coming
              </Text>
              <Stepper guests={guests} max={villa.guests} onChange={setGuests} tone="canvas" />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <button type="button" onClick={() => setRange(undefined)} disabled={!range} className="text-small font-medium underline-offset-4 hover:underline disabled:opacity-30">
                Clear dates
              </button>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full bg-ink px-5 py-2 text-small font-semibold text-canvas transition-opacity duration-fast hover:opacity-85">
                Done
              </button>
            </div>
          </div>
          </div>
        )}

        {/* The bar: dark glass, like the hero's card. */}
        <div className="flex items-center gap-2 rounded-full border border-on-deep/10 bg-night/90 p-2 pl-5 text-on-deep shadow-float backdrop-blur-md md:gap-0 md:pl-7">
          {/* Phones: the price keeps its width and the dates take what is left. */}
          <div className="shrink-0 md:w-40">{priceBlock}</div>

          <span aria-hidden className="mx-4 hidden h-8 w-px bg-on-deep/15 md:block" />

          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex min-w-0 flex-1 items-center gap-3 rounded-full px-3 py-1.5 text-left transition-colors duration-fast hover:bg-on-deep/10">
            <CalendarDays className="hidden size-4 shrink-0 opacity-70 sm:block" />
            <span className="min-w-0">
              <Text as="span" variant="micro" tone="inherit" className="block uppercase tracking-eyebrow opacity-60">
                Dates
              </Text>
              <Text as="span" variant="small" weight="semibold" tone="inherit" className="block truncate">
                {label || "Add dates"}
              </Text>
            </span>
          </button>

          <span aria-hidden className="mx-4 hidden h-8 w-px bg-on-deep/15 md:block" />

          <div className="hidden items-center gap-3 md:flex">
            <Stepper guests={guests} max={villa.guests} onChange={setGuests} tone="deep" />
          </div>

          <button
            type="button"
            onClick={book}
            className="ml-auto flex shrink-0 items-center gap-2 rounded-full bg-canvas px-4 py-3 text-small font-semibold text-ink transition-opacity duration-fast hover:opacity-90 md:ml-4 md:px-6"
          >
            {sent ? (
              <>
                <Check className="size-4" />
                Request sent
              </>
            ) : (
              <>
                Book now
                <ArrowRight className="hidden size-4 sm:block" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
