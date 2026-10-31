import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, Minus, Plus, X } from "lucide-react";
import { villas, type Feeling, type Villa } from "@/data/villas";
import { OFF_SEASON_DISCOUNT, budgetSteps, completeLine, starterLines, filterVillas, findVillas, isLowSeason, monthNames, offSeasonPrice, readIntent, themeById, whenLabel, type Filters, type ThemeId } from "@/lib/search";
import FeelingIcon from "@/components/FeelingIcon";
import { feelingName } from "@/components/VillaFilterFields";
import { vibesHeading } from "@/data/vibes";
import { Button, PinGrid, Text, cn } from "@/design-system";

/**
 * The hero's search: it opens in the page, under the prompt line, once what is typed matches something (a line
 * we can finish, or a feeling, place or party size we understand), pushing the rest of the hero down, and folds
 * away when it no longer does. Searching, it is no box: one quiet line of what was understood and three simple
 * controls (when, guests, budget) that the words fill and the guest can change, ways to finish the sentence,
 * then the villas that fit as a masonry of photographs, each with its details underneath, filling the screen.
 * The composer (tapping instead of typing) asks its questions the same way, on the page, above the same results.
 * The full filters live on the Collections page.
 */

// undefined: follow the words. null: removed by hand.
type Choice<T> = T | null | undefined;

interface Choices {
  feeling: Choice<Feeling>;
  country: Choice<string>;
  guests: Choice<number>;
  month: Choice<number>;
  budget: Choice<number>;
  /** Themes the guest removed from what the words asked. */
  dropped: ThemeId[];
  /** Exclusions the guest removed ("country:Italy", "theme:pool", "month:8", "adults"). */
  kept: string[];
}

const initialChoices: Choices = { feeling: undefined, country: undefined, guests: undefined, month: undefined, budget: undefined, dropped: [], kept: [] };

const follow = <T,>(choice: Choice<T>, fromWords: T | undefined) => (choice === undefined ? fromWords : (choice ?? undefined));

export type SearchOption =
  | { kind: "line"; id: string; line: string }
  | { kind: "villa"; id: string; villa: Villa }
  | { kind: "offer"; id: string; villa: Villa; month: number };

export const useHeroSearch = (query: string) => {
  const [choices, setChoices] = useState<Choices>(initialChoices);
  const intent = useMemo(() => readIntent(query), [query]);
  // A cleared line starts over: choices made by hand go with it.
  const blank = !query.trim();
  useEffect(() => {
    if (blank) setChoices(initialChoices);
  }, [blank]);

  const filters: Filters = {
    feeling: follow(choices.feeling, intent.feeling),
    country: follow(choices.country, intent.country),
    guests: follow(choices.guests, intent.guests),
    maxPrice: follow(choices.budget, intent.budget?.weekly),
    themes: intent.themes.filter((t) => !choices.dropped.includes(t)),
    notCountries: intent.avoid.countries.filter((c) => !choices.kept.includes(`country:${c}`)),
    notThemes: intent.avoid.themes.filter((t) => !choices.kept.includes(`theme:${t}`)),
    adultsOnly: (intent.avoid.adultsOnly && !choices.kept.includes("adults")) || undefined,
    sort: intent.sort,
  };

  // Best fits first; and never a dead end: a budget below the houses that fit, or a line asking for value, leads
  // with the most accessible; wishes no single house meets show the houses meeting most of them; a line we
  // cannot read at all is matched on its own words against what each villa says about itself.
  const accessible = choices.budget === undefined && !!intent.budget?.accessible;
  // The month is the one chosen, else the one the line names; offers fall back to the current one.
  const chosenMonth = follow(choices.month, intent.when?.month);
  const month = chosenMonth ?? new Date().getMonth() + 1;
  const { mode, results } = findVillas(filters, { line: query, accessible, browse: intent.browse, month: chosenMonth });
  const byValue = mode === "value";
  const closest = byValue && !accessible;
  const avoidedMonths = intent.avoid.months.filter((m) => !choices.kept.includes(`month:${m}`));
  const understood = !!(filters.feeling || filters.country || filters.guests || intent.budget || filters.themes?.length || intent.when || intent.browse || intent.sort || filters.notCountries?.length || filters.notThemes?.length || filters.adultsOnly || avoidedMonths.length) || mode === "words";
  // Where "Show N villas" goes: the same houses, by price when value leads, without the themes no house combines.
  const target: Filters = byValue ? { ...filters, maxPrice: undefined, sort: "price" } : mode === "near" ? { ...filters, themes: undefined } : mode === "words" ? {} : filters;
  const regardless = filterVillas({ ...filters, maxPrice: undefined, themes: undefined });

  // Villas that fit but are in their quiet season in the month of travel are offered at the off-season rate.
  // (not for a month the line rules out: "not in August" gets no August offer)
  const offers = understood && !avoidedMonths.includes(month) ? results.filter((v) => v.priceFrom && isLowSeason(v, month)).slice(0, 2) : [];

  const options = useMemo<SearchOption[]>(() => {
    const lines = completeLine(query, filters, 3).map((line, i) => ({ kind: "line" as const, id: `line-${i}`, line }));
    const deals = offers.map((villa) => ({ kind: "offer" as const, id: `offer-${villa.id}`, villa, month }));
    const picks = understood
      ? results
          .filter((v) => !offers.includes(v))
          .slice(0, 3)
          .map((villa) => ({ kind: "villa" as const, id: `villa-${villa.id}`, villa }))
      : [];
    return [...lines, ...deals, ...picks];
    // filters is rebuilt every render; its parts are the real dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, month, understood, mode, offers.length, results.length, filters.feeling, filters.country, filters.guests, filters.maxPrice, filters.themes?.join()]);

  const update = (patch: Partial<Choices>) => setChoices((c) => ({ ...c, ...patch }));
  const touched = JSON.stringify(choices) !== JSON.stringify(initialChoices);

  // What the controls show: the words' own phrasing while they lead ("2 Aug", "€150 / night"), else the choice.
  const whenShown = choices.month === undefined && intent.when ? whenLabel(intent.when) : chosenMonth ? monthNames[chosenMonth - 1] : "Any time";
  const budgetShown =
    choices.budget === undefined && intent.budget
      ? intent.budget.accessible
        ? intent.budget.label
        : `Up to ${intent.budget.label}`
      : filters.maxPrice
        ? `Under €${Math.round(filters.maxPrice / 1000)}k`
        : "Any";

  // A real sentence (three words or more) we cannot place still gets an answer: a hint and a way on.
  const stuck = !understood && !options.length && query.trim().split(/\s+/).length >= 3;
  // Open whenever there is something to show, the line was understood, or it needs that hint.
  const visible = options.length > 0 || understood || stuck;
  // The most accessible weekly price among what is shown, for the quiet "from €…" beside the heading.
  const from = byValue ? results.find((v) => v.priceFrom)?.priceFrom : undefined;
  // Larger than any single house: the concierge arranges neighbouring ones.
  const tooMany = !!filters.guests && !regardless.length && filters.guests > Math.max(...filterVillas({}).map((v) => v.guests));

  return { intent, update, touched, understood, visible, stuck, mode, byValue, closest, from, tooMany, target, filters, results, options, month, chosenMonth, whenShown, budgetShown, dropped: choices.dropped, kept: choices.kept, avoidedMonths };
};

type HeroSearch = ReturnType<typeof useHeroSearch>;

/**
 * The line, with the part not yet typed set in ink, the way search engines show a completion. A long line
 * shows only its last few words before the completion, so what is being added is always in view.
 */
const Completion = ({ line, typed }: { line: string; typed: string }) => {
  const t = typed.trim();
  if (t && line.toLowerCase().startsWith(t.toLowerCase())) {
    const written = line.slice(0, t.length);
    const words = written.split(/\s+/);
    const shown = written.length > 36 ? `…${words.slice(-3).join(" ")}` : written;
    return (
      <>
        <span className="text-ink-soft">{shown}</span>
        <span className="font-semibold">{line.slice(t.length)}</span>
      </>
    );
  }
  return <>{line}</>;
};

const optionClass = (active: boolean) => cn("cursor-pointer rounded-control transition-colors duration-fast ease-ds-out", active ? "bg-ink/5" : "hover:bg-ink/5");

const Heading = ({ children, aside }: { children: ReactNode; aside?: ReactNode }) => (
  <div className="mb-2 flex items-baseline justify-between gap-3">
    <Text variant="micro" tone="subtle" className="uppercase tracking-eyebrow">
      {children}
    </Text>
    {aside && (
      <Text as="span" variant="caption" tone="soft">
        {aside}
      </Text>
    )}
  </div>
);

/** One of the three controls: a quiet pill showing its value, opening a row of choices under the bar. */
const Control = ({ label, value, open, onToggle }: { label: string; value: string; open: boolean; onToggle: () => void }) => (
  <button
    type="button"
    aria-expanded={open}
    onClick={onToggle}
    onMouseDown={(e) => e.preventDefault()}
    className={cn(
      "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-small transition-colors duration-base ease-ds-out",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      open ? "border-ink bg-ink text-canvas" : "border-ink/15 hover:border-ink/40"
    )}
  >
    <span className={open ? "text-canvas/70" : "text-ink-soft"}>{label}</span>
    <span className="font-semibold">{value}</span>
    <ChevronDown className={cn("size-3.5 transition-transform duration-base ease-ds-out", open && "rotate-180")} />
  </button>
);

const ChoiceChip = ({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onClick}
    onMouseDown={(e) => e.preventDefault()}
    className={cn(
      "inline-flex h-8 animate-ds-pop items-center rounded-full border px-3 text-caption font-medium transition-colors duration-base ease-ds-out",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      pressed ? "border-ink bg-ink text-canvas" : "border-ink/15 hover:border-ink/40"
    )}
  >
    {children}
  </button>
);

const euros = (n: number) => `€${n >= 1000 ? `${Math.round(n / 1000)}k` : n}`;

// How many villas the results show before "Show N villas" takes over.
const SHOWN = 12;
// Tile heights cycle through this rhythm so the masonry never lines up into rows (as on the home page).
const rhythm = [0.8, 1.05, 0.72, 0.92, 1.12, 0.78, 0.7, 0.98];

/** A villa in the results: the photograph, then its name, place, size and price, always in view. */
const VillaTile = ({
  villa,
  offerMonth,
  active,
  option,
  onPick,
  ratio,
}: {
  villa: Villa;
  /** In its quiet season this month: shown at the off-season rate. */
  offerMonth?: number;
  active: boolean;
  /** The listbox wiring, for the villas the arrow keys reach. */
  option?: Record<string, unknown>;
  onPick: () => void;
  /** Read by PinGrid to deal the tile to a column. */
  ratio: number;
}) => (
  <Link
    to={offerMonth ? `/villa/${villa.id}?offer=${offerMonth}` : `/villa/${villa.id}`}
    {...option}
    onMouseDown={(e) => e.preventDefault()}
    onClick={(e) => {
      e.preventDefault();
      onPick();
    }}
    className="group mb-5 block animate-ds-rise focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:mb-6"
  >
    <div
      className={cn("relative overflow-hidden rounded-tile bg-canvas-sunk transition-shadow duration-fast ease-ds-out", active && "ring-2 ring-ink ring-offset-2 ring-offset-canvas")}
      style={{ aspectRatio: String(ratio) }}
    >
      <img src={villa.image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" />
      {offerMonth && (
        <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-micro font-semibold text-canvas">
          −{Math.round(OFF_SEASON_DISCOUNT * 100)}% in {monthNames[offerMonth - 1]}
        </span>
      )}
    </div>
    <Text variant="small" weight="semibold" className="mt-3 truncate">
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

export interface HeroSearchPanelProps {
  open: boolean;
  query: string;
  search: HeroSearch;
  active: number;
  onHover: (index: number) => void;
  onPick: (option: SearchOption) => void;
  onSubmit: () => void;
  /** Shown first (the tap-to-build composer); its line suggestions then stand aside. */
  top?: ReactNode;
  /** Questions are still being answered: hold the results back, keeping only the way to see them. */
  quiet?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const HeroSearchPanel = ({ open, query, search, active, onHover, onPick, onSubmit, top, quiet, className, style }: HeroSearchPanelProps) => {
  const { kept, avoidedMonths } = search;
  const { update, understood, stuck, mode, byValue, closest, from, tooMany, filters, results, options, chosenMonth, whenShown, budgetShown, dropped } = search;
  // Which control's choices are showing under the bar.
  const [editing, setEditing] = useState<"when" | "budget" | null>(null);
  const toggle = (which: "when" | "budget") => setEditing((e) => (e === which ? null : which));
  // Picking a choice sets it and folds the row away.
  const choose = (patch: Parameters<typeof update>[0]) => {
    update(patch);
    setEditing(null);
  };
  useEffect(() => {
    if (!open) setEditing(null);
  }, [open]);

  // The next twelve months, starting with this one.
  const thisMonth = new Date().getMonth() + 1;
  const months = Array.from({ length: 12 }, (_, i) => ((thisMonth - 1 + i) % 12) + 1);

  // What the panel has understood, as removable tokens.
  const tokens = [
    filters.feeling && { key: "feeling", label: feelingName(filters.feeling), icon: <FeelingIcon id={filters.feeling} className="size-3.5" />, clear: () => update({ feeling: null }) },
    filters.country && { key: "country", label: filters.country, clear: () => update({ country: null }) },
    ...(filters.themes ?? []).map((t) => ({ key: t, label: themeById[t].label, clear: () => update({ dropped: [...dropped, t] }) })),
    // What the line rules out, drawn in outline so it reads apart from what it asks for.
    filters.adultsOnly && { key: "adults", label: "Adults only", negative: true, clear: () => update({ kept: [...kept, "adults"] }) },
    ...(filters.notCountries ?? []).map((c) => ({ key: `not-${c}`, label: `Not ${c}`, negative: true, clear: () => update({ kept: [...kept, `country:${c}`] }) })),
    ...(filters.notThemes ?? []).map((t) => ({ key: `not-${t}`, label: `No ${themeById[t].label.toLowerCase()}`, negative: true, clear: () => update({ kept: [...kept, `theme:${t}`] }) })),
    ...avoidedMonths.map((m) => ({ key: `not-m${m}`, label: `Not in ${monthNames[m - 1]}`, negative: true, clear: () => update({ kept: [...kept, `month:${m}`] }) })),
  ].filter(Boolean) as { key: string; label: string; icon?: ReactNode; negative?: boolean; clear: () => void }[];

  const heading = byValue
    ? closest
      ? "Closest to your budget"
      : "Most accessible first"
    : mode === "near"
      ? "Closest to what you asked"
      : mode === "words"
        ? "Closest to what you wrote"
        : "Villas that fit";
  const lines = top ? [] : options.filter((o) => o.kind === "line");
  const indexOf = (o: SearchOption) => options.indexOf(o);

  // The villas show as photographs: the off-season offers first, then the rest of what fits.
  const offerIds = new Set(options.flatMap((o) => (o.kind === "offer" ? [o.villa.id] : [])));
  const shown = quiet ? [] : [...results.filter((v) => offerIds.has(v.id)), ...results.filter((v) => !offerIds.has(v.id))].slice(0, SHOWN);
  const optionFor = (id: string) => options.find((o) => o.kind !== "line" && o.villa.id === id);
  // A plain fit takes the vibe's own heading ("Far from everything, the two of you"); the fallbacks keep theirs.
  const company = search.intent.company;
  const title = !byValue && mode !== "near" && mode !== "words" && (filters.feeling || company) ? vibesHeading(filters.feeling ?? undefined, company) : heading;

  // The panel eases to the height of its content as rows come and go, rather than jumping.
  // Measured from the rows themselves (not the list, which fills the panel) plus the bar above them.
  const list = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  // What was understood, shown as tokens (the composer shows its own parts instead) and controls.
  const refining = (!top && tokens.length > 0) || understood;
  const hasBar = !!top || refining;
  useEffect(() => {
    const measure = () => {
      if (!list.current || !rows.current) return;
      const pad = getComputedStyle(list.current);
      setHeight(rows.current.offsetHeight + parseFloat(pad.paddingTop) + parseFloat(pad.paddingBottom) + (bar.current?.offsetHeight ?? 0) + 2);
    };
    const ro = new ResizeObserver(measure);
    if (rows.current) ro.observe(rows.current);
    if (bar.current) ro.observe(bar.current);
    measure();
    return () => ro.disconnect();
  }, [understood, hasBar]);

  // Shared by every row: hover and the arrow keys light the same option.
  const optionProps = (o: SearchOption) => ({
    id: `hero-opt-${indexOf(o)}`,
    role: "option",
    "aria-selected": active === indexOf(o),
    onMouseEnter: () => onHover(indexOf(o)),
    onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault(),
    onClick: () => onPick(o),
  });

  // When, who and how much: filled from the words, changeable by hand (the composer asks the first two itself).
  const controls = (
    <>
      {!top && <Control label="When" value={whenShown} open={editing === "when"} onToggle={() => toggle("when")} />}
      {!top && (
        <div className="inline-flex h-9 items-center gap-1 rounded-full border border-ink/15 pl-3.5 pr-1 text-small">
          <span className="text-ink-soft">Guests</span>
          <button
            type="button"
            aria-label="Fewer guests"
            disabled={!filters.guests}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => update({ guests: filters.guests && filters.guests > 1 ? filters.guests - 1 : null })}
            className="ml-1 flex size-7 items-center justify-center rounded-full transition-colors duration-fast hover:bg-ink/5 disabled:opacity-30"
          >
            <Minus className="size-3.5" />
          </button>
          <span key={filters.guests ?? 0} className="w-5 animate-ds-pop text-center font-semibold tabular-nums">
            {filters.guests ?? "Any"}
          </span>
          <button
            type="button"
            aria-label="More guests"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => update({ guests: (filters.guests ?? 0) + 1 })}
            className="flex size-7 items-center justify-center rounded-full transition-colors duration-fast hover:bg-ink/5"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
      )}
      <Control label="Budget" value={budgetShown} open={editing === "budget"} onToggle={() => toggle("budget")} />
    </>
  );

  // The open control's choices, in a row under the controls.
  const choices = (
    <>
      {editing === "when" && (
        <div className="flex flex-wrap gap-1.5">
          <ChoiceChip pressed={!chosenMonth} onClick={() => choose({ month: null })}>
            Any time
          </ChoiceChip>
          {months.map((m) => (
            <ChoiceChip key={m} pressed={chosenMonth === m} onClick={() => choose({ month: m })}>
              {monthNames[m - 1].slice(0, 3)}
            </ChoiceChip>
          ))}
        </div>
      )}
      {editing === "budget" && (
        <div className="flex flex-wrap gap-1.5">
          <ChoiceChip pressed={!filters.maxPrice} onClick={() => choose({ budget: null })}>
            Any
          </ChoiceChip>
          {budgetSteps.map((b) => (
            <ChoiceChip key={b} pressed={filters.maxPrice === b} onClick={() => choose({ budget: b })}>
              Under {euros(b)} / week
            </ChoiceChip>
          ))}
          {/* A budget the words named that is not one of the steps stays shown, as it was put. */}
          {filters.maxPrice && !(budgetSteps as readonly number[]).includes(filters.maxPrice) && (
            <ChoiceChip pressed onClick={() => setEditing(null)}>
              {budgetShown}
            </ChoiceChip>
          )}
        </div>
      )}
    </>
  );

  // The way on: every villa that fits, or the concierge when none does.
  const showButton = results.length ? (
    <Button shape="pill" onMouseDown={(e) => e.preventDefault()} onClick={onSubmit}>
      <span>
        Show{" "}
        <span key={results.length} className="inline-block animate-ds-pop tabular-nums">
          {results.length === villas.length ? "all" : results.length}
        </span>{" "}
        {results.length === 1 ? "villa" : "villas"}
      </span>
      <ArrowRight className="size-4" />
    </Button>
  ) : (
    <Button asChild shape="pill">
      <Link to="/concierge">
        Ask our concierge
        <ArrowRight className="size-4" />
      </Link>
    </Button>
  );

  return (
    <div
      id="hero-search-panel"
      aria-hidden={!open}
      // React 18 has no typed `inert`; an empty string sets the attribute.
      {...{ inert: open ? undefined : "" }}
      data-lenis-prevent
      // No box: everything sits straight on the page.
      className={cn("flex flex-col overflow-hidden transition-[height,opacity,margin] duration-slow ease-ds-out", open ? "opacity-100" : "pointer-events-none opacity-0", className)}
      // In the page, not over it: closed it takes no room, open it is as tall as its content and pushes what follows.
      style={{ ...style, height: open ? height : 0 }}
    >
      {/* The composer's questions, then what the words say so far, the controls and the way to every result. */}
      {hasBar && (
        <div ref={bar} className="flex shrink-0 flex-col gap-5 pb-6">
        {top}
        {refining && (
        <div role="group" aria-label="Refine" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {!top && tokens.map((t) => (
              <span
                key={`${t.key}-${t.label}`}
                className={cn(
                  "inline-flex h-8 animate-ds-pop items-center gap-1.5 rounded-full pl-3 pr-1 text-caption font-semibold",
                  t.negative ? "border border-ink/30 text-ink" : "bg-ink text-canvas"
                )}
              >
                {t.icon}
                {t.label}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={t.clear}
                  aria-label={`Remove ${t.label}`}
                  className={cn("flex size-6 items-center justify-center rounded-full transition-colors duration-fast", t.negative ? "hover:bg-ink/10" : "hover:bg-canvas/15")}
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
            {understood && !quiet && (
              <>
                {!top && tokens.length > 0 && <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-ink/15 sm:block" />}
                {controls}
              </>
            )}
            {understood && <div className="ml-auto pl-2">{showButton}</div>}
          </div>
          {choices}
        </div>
        )}
        </div>
      )}

      <div ref={list} role="listbox" aria-label="Suggestions" className="-mx-2 min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-2 pb-6">
        <div ref={rows} className="flex flex-col gap-6">

        {/* A sentence we cannot place: what helps, a few lines to start from, and the concierge. */}
        {stuck && (
          <div className="flex animate-ds-rise flex-col gap-3">
            <Text variant="small" tone="soft">
              Tell us a feeling, a place or who is coming, or let our concierge take it from here.
            </Text>
            <div className="flex flex-wrap gap-2">
              {starterLines.slice(0, 3).map((line) => (
                <ChoiceChip key={line} pressed={false} onClick={() => onPick({ kind: "line", id: line, line })}>
                  {line}
                </ChoiceChip>
              ))}
              <Button asChild size="sm" variant="ghost" shape="pill">
                <Link to="/concierge">
                  Ask our concierge
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        )}

        {/* Understood, but no single house fits: a party larger than any house goes to the concierge. */}
        {understood && !results.length && (
          <div className="animate-ds-rise rounded-card border border-dashed border-ink/20 px-4 py-3">
            <Text variant="small" tone="soft">
              {tooMany
                ? `For ${filters.guests} guests, our concierge brings neighbouring houses together, so everyone stays as one party.`
                : "This combination is one for our concierge, who knows houses beyond the collection."}
            </Text>
          </div>
        )}

        {lines.length > 0 && (
          <div role="group" aria-label="Finish the thought">
            <Heading>Finish the thought</Heading>
            {/* Side by side, wrapping: a quiet line of ways on rather than a list. */}
            <div className="-mx-3 flex flex-wrap gap-x-2">
              {lines.map((o) => (
                <div key={o.line} {...optionProps(o)} className={cn("group flex min-w-0 max-w-full animate-ds-rise items-center gap-2 px-3 py-2", optionClass(active === indexOf(o)))}>
                  <ArrowUpRight className="size-4 shrink-0 text-ink-subtle transition-transform duration-base ease-ds-out group-hover:-translate-y-px group-hover:translate-x-px" />
                  <Text as="span" variant="body" className="min-w-0 truncate">
                    <Completion line={o.line} typed={query} />
                  </Text>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Searching: the villas that fit, as photographs with their details, in the home page's masonry. */}
        {shown.length > 0 && (
          <div role="group" aria-label={title}>
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <Text variant="title" className="animate-ds-rise">
                {title}
              </Text>
              <Text as="span" variant="caption" tone="soft" className="shrink-0">
                {byValue && from ? `From €${from.toLocaleString()} a week` : `${results.length} ${results.length === 1 ? "villa" : "villas"}`}
              </Text>
            </div>
            <PinGrid>
              {shown.map((villa, i) => {
                const o = optionFor(villa.id);
                const offerMonth = offerIds.has(villa.id) ? search.month : undefined;
                const fallback: SearchOption = offerMonth ? { kind: "offer", id: `offer-${villa.id}`, villa, month: offerMonth } : { kind: "villa", id: `villa-${villa.id}`, villa };
                return (
                  <VillaTile
                    key={villa.id}
                    villa={villa}
                    ratio={rhythm[i % rhythm.length]}
                    offerMonth={offerMonth}
                    active={!!o && active === indexOf(o)}
                    option={o && optionProps(o)}
                    onPick={() => onPick(o ?? fallback)}
                  />
                );
              })}
            </PinGrid>
          </div>
        )}

        </div>
      </div>
    </div>
  );
};
