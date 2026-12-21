import { useEffect, useRef, useState } from "react";
import { CalendarDays, MapPin, Search, Users, X } from "lucide-react";
import { format, isValid, parseISO } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { stayLabel } from "@/lib/booking";
import { countries } from "@/lib/search";
import { Button, Stepper, Text, cn } from "@/design-system";

export interface StaySearchValue {
  country?: string;
  from?: string;
  to?: string;
  guests?: number;
}

export interface StaySearchBarProps {
  value: StaySearchValue;
  /** Committed only when the user clicks Search. */
  onSubmit: (value: StaySearchValue) => void;
  className?: string;
}

type Panel = "where" | "dates" | "guests" | null;

const guestPresets = [2, 4, 6, 8, 10, 12];

const toDate = (iso?: string) => {
  if (!iso) return undefined;
  const d = parseISO(iso);
  return isValid(d) ? d : undefined;
};

const toIso = (d?: Date) => (d ? format(d, "yyyy-MM-dd") : undefined);

// Square 0px Soho calendar classes matching design-system tokens.
const calendarClasses = {
  months: "flex flex-col sm:flex-row sm:gap-8",
  month: "space-y-3",
  caption: "relative flex items-center justify-center pt-1",
  caption_label: "text-small font-semibold text-ink",
  nav: "flex items-center space-x-1",
  nav_button:
    "flex size-8 items-center justify-center rounded-control border border-ink/15 bg-transparent p-0 text-ink transition-colors duration-fast hover:border-ink/40",
  nav_button_previous: "absolute left-0",
  nav_button_next: "absolute right-0",
  table: "w-full border-collapse",
  head_row: "grid grid-cols-7",
  head_cell: "w-9 py-1 text-center text-micro font-medium uppercase text-ink-subtle",
  row: "mt-1 grid grid-cols-7",
  cell: "relative flex size-9 items-center justify-center p-0 text-center text-small focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-ink/10",
  day: "flex size-9 items-center justify-center rounded-control p-0 font-normal text-ink transition-colors duration-fast hover:bg-ink/10 aria-selected:opacity-100",
  day_selected: "bg-ink text-canvas hover:bg-ink hover:text-canvas focus:bg-ink focus:text-canvas",
  day_range_middle: "aria-selected:bg-transparent aria-selected:text-ink",
  day_today: "font-semibold underline underline-offset-4",
  day_outside: "text-ink-ghost opacity-50",
  day_disabled: "text-ink-ghost line-through hover:bg-transparent",
};

/**
 * Airbnb-inspired top-bar search strip (Where · Dates · Guests + Search) styled in Archtaste's
 * Soho Editorial design system. Changes stay in draft until the user hits Search.
 */
export const StaySearchBar = ({ value, onSubmit, className }: StaySearchBarProps) => {
  const [open, setOpen] = useState<Panel>(null);
  const [draft, setDraft] = useState<StaySearchValue>(value);
  const [wide, setWide] = useState(() => (typeof window !== "undefined" ? window.matchMedia("(min-width: 768px)").matches : true));
  const root = useRef<HTMLDivElement>(null);

  // Sync draft when external URL/props change while closed.
  const valueKey = `${value.country ?? ""}|${value.from ?? ""}|${value.to ?? ""}|${value.guests ?? ""}`;
  useEffect(() => {
    setDraft(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueKey]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setWide(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const dismiss = () => {
    setOpen(null);
    setDraft(value);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(null);
        setDraft(value);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setDraft(value);
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, value]);

  const patch = (next: Partial<StaySearchValue>) => setDraft((cur) => ({ ...cur, ...next }));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const fromDate = toDate(draft.from);
  const toDateVal = toDate(draft.to);
  const range: DateRange | undefined = fromDate ? { from: fromDate, to: toDateVal } : undefined;
  const dateText = stayLabel({ from: fromDate, to: toDateVal });

  const whereText = draft.country || "Anywhere";
  const guestsText = draft.guests ? `${draft.guests} ${draft.guests === 1 ? "guest" : "guests"}` : "Add guests";

  const dirty =
    (draft.country ?? "") !== (value.country ?? "") ||
    (draft.from ?? "") !== (value.from ?? "") ||
    (draft.to ?? "") !== (value.to ?? "") ||
    (draft.guests ?? 0) !== (value.guests ?? 0);

  const toggle = (panel: Exclude<Panel, null>) => setOpen((cur) => (cur === panel ? null : panel));

  const commit = () => {
    setOpen(null);
    onSubmit(draft);
  };

  const segment = (active: boolean) =>
    cn(
      "flex h-full min-w-0 items-center gap-2 px-3.5 text-left text-small transition-colors duration-fast",
      "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink",
      active ? "bg-canvas-sunk text-ink" : "hover:bg-canvas-sunk/60"
    );

  // Anchor each popover directly beneath its trigger segment (wrapper owns horizontal positioning so animate-ds-rise never overrides translateX).
  const popoverAlign =
    open === "where"
      ? "sm:left-0 sm:w-[22rem]"
      : open === "guests"
        ? "sm:right-0 sm:w-[22rem]"
        : "sm:left-1/2 sm:-translate-x-1/2 sm:w-max";

  return (
    <div ref={root} className={cn("relative", className)}>
      {/* Desktop & tablet inline bar (Where · Dates · Guests · Search) */}
      <div
        role="search"
        aria-label="Filter by location, dates and guests"
        className={cn(
          "hidden h-11 w-fit max-w-full items-center rounded-control border bg-canvas transition-colors duration-base sm:inline-flex",
          open ? "border-ink" : "border-ink/15 hover:border-ink/35"
        )}
      >
        <button type="button" aria-expanded={open === "where"} onClick={() => toggle("where")} className={cn(segment(open === "where"), "max-w-[12.5rem]")}>
          <MapPin className={cn("size-4 shrink-0", draft.country || open === "where" ? "text-ink" : "text-ink-soft")} strokeWidth={1.5} aria-hidden />
          <span className="truncate font-medium text-ink">{whereText}</span>
        </button>

        <span aria-hidden className="h-5 w-px shrink-0 bg-ink/15" />

        <button type="button" aria-expanded={open === "dates"} onClick={() => toggle("dates")} className={cn(segment(open === "dates"), "max-w-[13.5rem]")}>
          <CalendarDays className={cn("size-4 shrink-0", dateText || open === "dates" ? "text-ink" : "text-ink-soft")} strokeWidth={1.5} aria-hidden />
          <span className={cn("truncate", dateText ? "font-medium text-ink" : "text-ink-soft")}>{dateText || "Any dates"}</span>
        </button>

        <span aria-hidden className="h-5 w-px shrink-0 bg-ink/15" />

        <button type="button" aria-expanded={open === "guests"} onClick={() => toggle("guests")} className={cn(segment(open === "guests"), "max-w-[11rem]")}>
          <Users className={cn("size-4 shrink-0", draft.guests || open === "guests" ? "text-ink" : "text-ink-soft")} strokeWidth={1.5} aria-hidden />
          <span className={cn("truncate", draft.guests ? "font-medium text-ink" : "text-ink-soft")}>{guestsText}</span>
        </button>

        <button
          type="button"
          onClick={commit}
          aria-label="Search villas"
          className={cn(
            "m-1 flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-control bg-ink text-canvas transition-all duration-fast hover:opacity-85",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
            dirty ? "px-3 text-caption font-semibold" : "w-8"
          )}
        >
          <Search className="size-3.5 shrink-0" strokeWidth={2} />
          {dirty && <span>Search</span>}
        </button>
      </div>

      {/* Phone compact summary bar */}
      <div className="flex h-10 items-center rounded-control border border-ink/15 bg-canvas sm:hidden">
        <button
          type="button"
          onClick={() => toggle(open ?? "where")}
          aria-expanded={open !== null}
          className="flex h-full min-w-0 flex-1 items-center gap-2 px-3 text-left text-caption"
        >
          <Search className="size-3.5 shrink-0 text-ink" strokeWidth={1.75} />
          <span className="truncate font-medium text-ink">{whereText}</span>
          <span aria-hidden className="text-ink-subtle">·</span>
          <span className="truncate text-ink-soft">{dateText || "Any dates"}</span>
          {draft.guests && (
            <>
              <span aria-hidden className="text-ink-subtle">·</span>
              <span className="shrink-0 text-ink-soft">{draft.guests}</span>
            </>
          )}
        </button>
      </div>

      {/* Popover positioning wrapper (separate from animate-ds-rise so transforms never collide) */}
      {open && (
        <div className={cn("fixed inset-x-4 top-[calc(var(--ds-nav-h)+0.5rem)] z-overlay sm:absolute sm:inset-x-auto sm:top-full sm:mt-2", popoverAlign)}>
          <div
            role="dialog"
            aria-label={open === "where" ? "Choose location" : open === "dates" ? "Choose dates" : "Choose guests"}
            data-lenis-prevent
            className="animate-ds-rise rounded-control border border-ink/20 bg-canvas p-5 text-ink shadow-float"
          >
            {/* Phone tab switcher inside popover */}
            <div className="mb-4 flex border-b border-ink/10 sm:hidden">
              {(
                [
                  ["where", "Where", MapPin],
                  ["dates", "Dates", CalendarDays],
                  ["guests", "Guests", Users],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setOpen(id)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 border-b-2 pb-2.5 text-caption font-medium transition-colors",
                    open === id ? "border-ink text-ink" : "border-transparent text-ink-soft"
                  )}
                >
                  <Icon className="size-3.5" strokeWidth={1.5} />
                  {label}
                </button>
              ))}
            </div>

            {open === "where" && (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <Text as="p" variant="small" weight="semibold">
                    Destination
                  </Text>
                  {draft.country && (
                    <button
                      type="button"
                      onClick={() => patch({ country: undefined })}
                      className="text-caption text-ink-soft underline-offset-4 hover:text-ink hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={!draft.country}
                    onClick={() => {
                      patch({ country: undefined });
                      setOpen("dates");
                    }}
                    className={cn(
                      "inline-flex h-10 items-center rounded-control border px-3.5 text-small transition-colors duration-fast",
                      !draft.country ? "border-ink bg-ink font-semibold text-canvas" : "border-ink/15 text-ink hover:border-ink/40"
                    )}
                  >
                    Anywhere
                  </button>
                  {countries.map((c) => {
                    const active = draft.country === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          patch({ country: c });
                          setOpen("dates");
                        }}
                        className={cn(
                          "inline-flex h-10 items-center rounded-control border px-3.5 text-small transition-colors duration-fast",
                          active ? "border-ink bg-ink font-semibold text-canvas" : "border-ink/15 text-ink hover:border-ink/40"
                        )}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 flex items-center justify-end border-t border-ink/10 pt-3">
                  <Button size="sm" onClick={commit}>
                    Search
                  </Button>
                </div>
              </div>
            )}

            {open === "dates" && (
              <div>
                <div className="mb-3 flex items-baseline justify-between gap-4">
                  <Text as="p" variant="small" weight="semibold">
                    {dateText || "When would you like to stay?"}
                  </Text>
                  <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Close dates"
                    className="hidden size-7 items-center justify-center text-ink-soft hover:text-ink sm:flex"
                  >
                    <X className="size-4" strokeWidth={1.5} />
                  </button>
                </div>
                <Calendar
                  mode="range"
                  selected={range}
                  onSelect={(next) => patch({ from: toIso(next?.from), to: toIso(next?.to) })}
                  numberOfMonths={wide ? 2 : 1}
                  disabled={{ before: today }}
                  defaultMonth={fromDate ?? today}
                  classNames={calendarClasses}
                  className="p-0"
                />
                <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3">
                  <button
                    type="button"
                    disabled={!fromDate}
                    onClick={() => patch({ from: undefined, to: undefined })}
                    className="text-small text-ink-soft underline-offset-4 hover:text-ink hover:underline disabled:opacity-30"
                  >
                    Clear dates
                  </button>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setOpen("guests")}>
                      Guests
                    </Button>
                    <Button size="sm" onClick={commit}>
                      Search
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {open === "guests" && (
              <div className="space-y-4">
                <Stepper
                  label="Guests"
                  hint="Total people in your party"
                  value={draft.guests ?? 0}
                  min={0}
                  max={16}
                  onChange={(n) => patch({ guests: n > 0 ? n : undefined })}
                />
                <div className="flex flex-wrap gap-2 border-t border-ink/10 pt-3">
                  <button
                    type="button"
                    aria-pressed={!draft.guests}
                    onClick={() => patch({ guests: undefined })}
                    className={cn(
                      "inline-flex h-9 min-w-11 items-center justify-center rounded-control border px-3 text-small transition-colors duration-fast",
                      !draft.guests ? "border-ink bg-ink font-semibold text-canvas" : "border-ink/15 text-ink hover:border-ink/40"
                    )}
                  >
                    Any
                  </button>
                  {guestPresets.map((g) => {
                    const active = draft.guests === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={active}
                        onClick={() => patch({ guests: g })}
                        className={cn(
                          "inline-flex h-9 min-w-11 items-center justify-center rounded-control border px-3 text-small transition-colors duration-fast",
                          active ? "border-ink bg-ink font-semibold text-canvas" : "border-ink/15 text-ink hover:border-ink/40"
                        )}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-end border-t border-ink/10 pt-3">
                  <Button size="sm" onClick={commit}>
                    Search
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
