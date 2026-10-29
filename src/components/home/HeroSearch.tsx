import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { tasteArchetypes, villas, type Feeling, type Villa } from "@/data/villas";
import { getTasteImage } from "@/lib/taste";
import { completeLine, filterVillas, readIntent, type Filters, type MustHave, type PriceBand } from "@/lib/search";
import FeelingIcon from "@/components/FeelingIcon";
import { VillaFilterFields, feelingName } from "@/components/VillaFilterFields";
import { Button, Stepper, Text, cn } from "@/design-system";

/**
 * The hero's search, opened: while the prompt line has focus, a panel unfolds beneath it with ways to finish
 * the sentence, the tastes and villas that fit so far, and the practical filters. What the words say
 * (a feeling, a place, how many) fills the filters as you type; touching a filter takes over from the words.
 */

// undefined: follow the words. null: cleared by hand.
type Choice<T> = T | null | undefined;

interface Choices {
  feeling: Choice<Feeling>;
  country: Choice<string>;
  adults?: number;
  children: number;
  infants: number;
  bedrooms?: number;
  price?: PriceBand;
  must: MustHave[];
}

const initialChoices: Choices = { feeling: undefined, country: undefined, children: 0, infants: 0, must: [] };

export type SearchOption =
  | { kind: "line"; id: string; line: string }
  | { kind: "taste"; id: string; name: string; image: string; count: number }
  | { kind: "villa"; id: string; villa: Villa };

export const useHeroSearch = (query: string) => {
  const [choices, setChoices] = useState<Choices>(initialChoices);
  const intent = useMemo(() => readIntent(query), [query]);

  const adults = choices.adults ?? intent.guests ?? 0;
  const guests = adults + choices.children || undefined;

  const filters: Filters = {
    feeling: choices.feeling === undefined ? intent.feeling : (choices.feeling ?? undefined),
    country: choices.country === undefined ? intent.country : (choices.country ?? undefined),
    guests,
    bedrooms: choices.bedrooms,
    price: choices.price,
    must: choices.must,
  };

  const results = filterVillas(filters);

  const options = useMemo<SearchOption[]>(() => {
    const lines = completeLine(query, filters, 4).map((line, i) => ({ kind: "line" as const, id: `line-${i}`, line }));
    const tastes = tasteArchetypes
      .map((a) => ({ kind: "taste" as const, id: `taste-${a.name}`, name: a.name, image: getTasteImage(a.name), count: filterVillas({ ...filters, taste: a.name }).length }))
      .filter((t) => t.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
    const picks = results.slice(0, 3).map((villa) => ({ kind: "villa" as const, id: `villa-${villa.id}`, villa }));
    return [...lines, ...tastes, ...picks];
    // filters is rebuilt every render; its parts are the real dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, results.length, filters.feeling, filters.country, filters.guests, filters.bedrooms, filters.price, choices.must]);

  const update = (patch: Partial<Choices>) => setChoices((c) => ({ ...c, ...patch }));
  const reset = () => setChoices(initialChoices);
  const touched = JSON.stringify(choices) !== JSON.stringify(initialChoices);

  return { choices, update, reset, touched, intent, adults, filters, results, options };
};

type HeroSearch = ReturnType<typeof useHeroSearch>;

/** The line, with the part not yet typed set in ink, the way search engines show a completion. */
const Completion = ({ line, typed }: { line: string; typed: string }) => {
  const t = typed.trim();
  if (t && line.toLowerCase().startsWith(t.toLowerCase()))
    return (
      <>
        <span className="text-ink-soft">{line.slice(0, t.length)}</span>
        <span className="font-semibold">{line.slice(t.length)}</span>
      </>
    );
  return <>{line}</>;
};

const optionClass = (active: boolean) =>
  cn("cursor-pointer rounded-control transition-colors duration-fast ease-ds-out", active ? "bg-ink/5" : "hover:bg-ink/5");

export interface HeroSearchPanelProps {
  open: boolean;
  query: string;
  search: HeroSearch;
  active: number;
  onHover: (index: number) => void;
  onPick: (option: SearchOption) => void;
  onSubmit: () => void;
  onClose: () => void;
  className?: string;
  style?: CSSProperties;
}

export const HeroSearchPanel = ({ open, query, search, active, onHover, onPick, onSubmit, onClose, className, style }: HeroSearchPanelProps) => {
  const { choices, update, reset, touched, intent, adults, filters, results, options } = search;

  // What the panel has understood, as removable tokens.
  const tokens = [
    filters.feeling && { key: "feeling", label: feelingName(filters.feeling), icon: <FeelingIcon id={filters.feeling} className="size-3.5" />, clear: () => update({ feeling: null }) },
    filters.country && { key: "country", label: filters.country, clear: () => update({ country: null }) },
    filters.guests && { key: "guests", label: `${filters.guests} ${filters.guests === 1 ? "guest" : "guests"}`, clear: () => update({ adults: 0, children: 0 }) },
  ].filter(Boolean) as { key: string; label: string; icon?: ReactNode; clear: () => void }[];

  const lines = options.filter((o) => o.kind === "line");
  const tastes = options.filter((o) => o.kind === "taste");
  const picks = options.filter((o) => o.kind === "villa");
  const indexOf = (o: SearchOption) => options.indexOf(o);

  // Each block of the panel arrives a beat after the one before it.
  const enter = (step: number): CSSProperties => ({ transitionDelay: open ? `${120 + step * 60}ms` : "0ms" });
  const enterClass = cn("transition-[opacity,transform] duration-slow ease-ds-out", open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0");

  return (
    <div
      id="hero-search-panel"
      aria-hidden={!open}
      // React 18 has no typed `inert`; an empty string sets the attribute.
      {...{ inert: open ? undefined : "" }}
      data-lenis-prevent
      className={cn(
        "absolute z-10 flex flex-col overflow-hidden rounded-frame border border-ink/10 bg-canvas/80 backdrop-blur-xl",
        "transition-[clip-path,opacity] duration-slow ease-ds-out",
        open ? "opacity-100" : "pointer-events-none opacity-0",
        className
      )}
      style={{ ...style, clipPath: open ? "inset(0 0 0 0 round var(--ds-radius-frame))" : "inset(0 0 100% 0 round var(--ds-radius-frame))" }}
    >
      {/* What the words say so far. */}
      <div className={cn("flex min-h-14 flex-wrap items-center gap-2 border-b border-ink/10 px-5 py-3 md:px-7", enterClass)} style={enter(0)}>
        <Text as="span" variant="micro" tone="subtle" className="mr-1 uppercase tracking-eyebrow">
          {tokens.length ? "Reading your words" : "Describe it your way"}
        </Text>
        {tokens.length ? (
          tokens.map((t) => (
            <span key={`${t.key}-${t.label}`} className="inline-flex h-8 animate-ds-pop items-center gap-1.5 rounded-full bg-ink pl-3 pr-1 text-caption font-semibold text-canvas">
              {t.icon}
              {t.label}
              <button type="button" onClick={t.clear} aria-label={`Remove ${t.label}`} className="flex size-6 items-center justify-center rounded-full transition-colors duration-fast hover:bg-canvas/15">
                <X className="size-3" />
              </button>
            </span>
          ))
        ) : (
          <Text as="span" variant="caption" tone="soft">
            a feeling, a place, who is coming: “a quiet week in Italy for two”.
          </Text>
        )}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto overflow-x-hidden md:grid-cols-[1.15fr_1fr]">
        {/* Suggestions. */}
        <div role="listbox" aria-label="Suggestions" className="flex flex-col gap-6 p-5 md:border-r md:border-ink/10 md:p-7">
          <div role="group" aria-label={query.trim() ? "Finish the thought" : "Start with a feeling"} className={cn(enterClass, !lines.length && "hidden")} style={enter(1)}>
            <Text variant="micro" tone="subtle" className="mb-2 uppercase tracking-eyebrow">
              {query.trim() ? "Finish the thought" : "Start with a feeling"}
            </Text>
            <div className="-mx-3 flex flex-col">
              {lines.map((o) => (
                <div
                  key={o.line}
                  id={`hero-opt-${indexOf(o)}`}
                  role="option"
                  aria-selected={active === indexOf(o)}
                  onMouseEnter={() => onHover(indexOf(o))}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onPick(o)}
                  className={cn("group flex animate-ds-rise items-center gap-3 px-3 py-2.5", optionClass(active === indexOf(o)))}
                >
                  <ArrowUpRight className="size-4 shrink-0 text-ink-subtle transition-transform duration-base ease-ds-out group-hover:-translate-y-px group-hover:translate-x-px" />
                  <Text as="span" variant="body" className="min-w-0 truncate">
                    <Completion line={o.line} typed={query} />
                  </Text>
                </div>
              ))}
            </div>
          </div>

          {tastes.length > 0 && (
            <div role="group" aria-label="Tastes that fit" className={enterClass} style={enter(2)}>
              <Text variant="micro" tone="subtle" className="mb-3 uppercase tracking-eyebrow">
                Tastes that fit
              </Text>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {tastes.map((o) => (
                  <div
                    key={o.name}
                    id={`hero-opt-${indexOf(o)}`}
                    role="option"
                    aria-selected={active === indexOf(o)}
                    onMouseEnter={() => onHover(indexOf(o))}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onPick(o)}
                    className="group animate-ds-rise cursor-pointer"
                  >
                    <div className={cn("aspect-[4/3] overflow-hidden rounded-tile bg-canvas-sunk transition-[outline-color] duration-base", "outline outline-2 outline-offset-2", active === indexOf(o) ? "outline-ink" : "outline-transparent")}>
                      <img src={o.image} alt="" className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" />
                    </div>
                    <Text variant="caption" weight="semibold" className="mt-2 truncate">
                      {o.name}
                    </Text>
                    <Text variant="caption" tone="soft">
                      {o.count} {o.count === 1 ? "villa" : "villas"}
                    </Text>
                  </div>
                ))}
              </div>
            </div>
          )}

          {picks.length > 0 && (
            <div role="group" aria-label="Villas that fit" className={enterClass} style={enter(3)}>
              <Text variant="micro" tone="subtle" className="mb-2 uppercase tracking-eyebrow">
                Villas that fit
              </Text>
              <div className="-mx-3 flex flex-col">
                {picks.map((o) => (
                  <div
                    key={o.villa.id}
                    id={`hero-opt-${indexOf(o)}`}
                    role="option"
                    aria-selected={active === indexOf(o)}
                    onMouseEnter={() => onHover(indexOf(o))}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onPick(o)}
                    className={cn("flex animate-ds-rise items-center gap-3 p-3", optionClass(active === indexOf(o)))}
                  >
                    <img src={o.villa.image} alt="" className="size-12 shrink-0 rounded-chip bg-canvas-sunk object-cover" />
                    <div className="min-w-0 flex-1">
                      <Text variant="small" weight="semibold" className="truncate">
                        {o.villa.name}
                      </Text>
                      <Text variant="caption" tone="soft" className="truncate">
                        {o.villa.location}, {o.villa.country} · Sleeps {o.villa.guests} · {o.villa.bedrooms} bedrooms
                      </Text>
                    </div>
                    <Text variant="caption" weight="semibold" className="shrink-0">
                      {o.villa.priceFrom ? (
                        <>
                          €{o.villa.priceFrom.toLocaleString()}
                          <span className="font-normal text-ink-soft"> / wk</span>
                        </>
                      ) : (
                        <span className="font-normal text-ink-soft">On request</span>
                      )}
                    </Text>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Practical filters. */}
        <div className={cn("border-t border-ink/10 p-5 md:border-t-0 md:p-7", enterClass)} style={enter(2)}>
          <VillaFilterFields
            value={filters}
            // Clearing a filter the words set must stick, so cleared values become null choices.
            onChange={(patch) => {
              const next: Partial<Choices> = {};
              if ("feeling" in patch) next.feeling = patch.feeling ?? null;
              if ("country" in patch) next.country = patch.country ?? null;
              if ("bedrooms" in patch) next.bedrooms = patch.bedrooms;
              if ("price" in patch) next.price = patch.price;
              if ("must" in patch) next.must = patch.must ?? [];
              update(next);
            }}
            fromWords={{
              feeling: choices.feeling === undefined && !!intent.feeling,
              country: choices.country === undefined && !!intent.country,
              guests: choices.adults === undefined && !!intent.guests,
            }}
            who={
              <>
                <Stepper label="Adults" hint="Ages 13 or above" value={adults} max={30} onChange={(n) => update({ adults: n })} />
                <Stepper
                  label="Children"
                  hint="Ages 2–12"
                  value={choices.children}
                  max={20}
                  // A child needs an adult with them, as on any booking site.
                  onChange={(n) => update({ children: n, adults: n > 0 && adults === 0 ? 1 : adults })}
                />
                <Stepper label="Infants" hint="Under 2, travel free" value={choices.infants} max={5} onChange={(n) => update({ infants: n })} />
              </>
            }
          />
        </div>
      </div>

      {/* The result, always in reach. */}
      <div // On phones the row keeps clear of the floating concierge button in the corner.
        className={cn("flex items-center justify-between gap-3 border-t border-ink/10 py-3 pl-5 pr-20 md:px-7", enterClass)} style={enter(3)}>
        <Text variant="caption" tone="soft" className="hidden md:block">
          <kbd className="font-sans font-semibold text-ink">↑↓</kbd> to choose · <kbd className="font-sans font-semibold text-ink">Enter</kbd> to search ·{" "}
          <button type="button" onClick={onClose} className="font-semibold text-ink underline-offset-4 hover:underline">
            Esc
          </button>{" "}
          to close
        </Text>
        <div className="flex items-center gap-2 md:ml-auto">
          {touched && (
            <Button variant="ghost" shape="pill" onClick={reset}>
              Clear filters
            </Button>
          )}
          {results.length ? (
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
                Nothing yet. Ask our concierge
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
