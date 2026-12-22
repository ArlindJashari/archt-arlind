import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { VillaCardListing, VillaFeedItem } from "@/components/VillaResult";
import { feelingName } from "@/components/VillaFilterFields";
import { Token } from "@/components/search/SearchParts";
import { FilterSheet, type ExtraFilter } from "@/components/search/FilterSheet";
import { StaySearchBar } from "@/components/search/StaySearchBar";
import { euros, villaCount } from "@/components/search/format";
import { feelings } from "@/data/villas";
import { feelingIntro } from "@/data/feelingIntros";
import { companyLabel, filterVillas, fromParams, mustHaves, priceBands, rankVillas, themeById, toParams, type Filters } from "@/lib/search";
import { Button, ChipRow, ListingGrid, RemoveChip, Text, usePhone } from "@/design-system";

/**
 * Collections: the hero's search, as a page. The same line on top (what is being looked for, large and light),
 * the same quiet bar of what is chosen and the controls that change it, each opening its choices under the bar
 * as the hero's do (no drawer), then the villas that fit as listing cards.
 */

// Villas per page: four rows of three on desktop.
const PAGE = 12;

const CollectionsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const phone = usePhone();
  // One set of filters, seeded from the URL (the home search links here) and written back to it, so a search can be shared.
  const [filters, setFilters] = useState<Filters>(() => fromParams(searchParams));
  const [sheet, setSheet] = useState(false);

  useEffect(() => setSearchParams(toParams(filters), { replace: true }), [filters, setSearchParams]);
  // A tab or a link to this page changes the address under it: read the filters again.
  const address = searchParams.toString();
  const [seen, setSeen] = useState(address);
  if (address !== seen) {
    setSeen(address);
    if (address !== toParams(filters).toString()) setFilters(fromParams(searchParams));
  }

  const update = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const must = filters.must ?? [];

  // Best fits first, then shown a page at a time so a large collection never arrives all at once.
  const results = useMemo(() => rankVillas(filterVillas(filters), filters), [filters]);
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [filters]);
  const visible = results.slice(0, shown);

  // What is chosen that no control in the bar shows (some arrive with the home search's link), as removable
  // tokens. Mood, taste, place and bedrooms already read in their own controls, so they are not repeated here.
  const otherFilters = [
    filters.company && { key: "company", label: companyLabel[filters.company], clear: () => update({ company: undefined }) },
    ...(filters.themes ?? []).map((t) => ({ key: `theme-${t}`, label: themeById[t].label, clear: () => update({ themes: filters.themes?.filter((x) => x !== t) }) })),
    filters.adultsOnly && { key: "adults", label: "Adults only", negative: true, clear: () => update({ adultsOnly: undefined }) },
    ...(filters.notCountries ?? []).map((c) => ({ key: `not-${c}`, label: `Not ${c}`, negative: true, clear: () => update({ notCountries: filters.notCountries?.filter((x) => x !== c) }) })),
    ...(filters.notThemes ?? []).map((t) => ({ key: `not-${t}`, label: `No ${themeById[t].label.toLowerCase()}`, negative: true, clear: () => update({ notThemes: filters.notThemes?.filter((x) => x !== t) }) })),
    filters.sort === "price" && { key: "sort", label: "Most accessible first", clear: () => update({ sort: undefined }) },
    filters.price && { key: "price", label: `${priceBands.find((b) => b.id === filters.price)!.label} / week`, clear: () => update({ price: undefined }) },
    ...(filters.must ?? []).map((id) => ({ key: id, label: mustHaves.find((m) => m.id === id)!.label, clear: () => update({ must: filters.must?.filter((m) => m !== id) }) })),
  ].filter(Boolean) as { key: string; label: string; negative?: boolean; clear: () => void }[];

  // Secondary filters chosen in the Filters sheet (Where, Dates, Guests live in the top StaySearchBar).
  const chosen = [
    filters.taste && { key: "taste", label: filters.taste, clear: () => update({ taste: undefined }) },
    filters.bedrooms && { key: "bedrooms", label: `${filters.bedrooms}+ bedrooms`, clear: () => update({ bedrooms: undefined }) },
    filters.maxPrice && { key: "budget", label: `Under ${euros(filters.maxPrice)} / week`, clear: () => update({ maxPrice: undefined }) },
    ...otherFilters,
  ].filter(Boolean) as { key: string; label: string; icon?: ReactNode; negative?: boolean; clear: () => void }[];

  // Keeps the feeling and the trip (where, dates, guests), as the sheet's Clear does.
  const clearChosen = () => setFilters(({ feeling, country, from, to, guests }) => ({ feeling, country, from, to, guests }));

  const anyFilter = chosen.length > 0 || !!filters.feeling || !!filters.country || !!filters.guests || !!filters.from;
  // With nothing chosen, the page title already says "Every villa", so the villas go without a heading of their own.
  const title = "Villas that fit";

  const count = villaCount(results.length);

  // The page's title: the feeling's name ("Celebrate"), else the taste's, else the whole collection; and a line
  // about it, mentioning who is coming when that is set.
  const heading = filters.feeling ? feelingName(filters.feeling) : (filters.taste ?? "Every villa");
  const party = filters.company ? `, ${companyLabel[filters.company].toLowerCase()}` : "";
  const intro = filters.feeling
    ? `${feelingIntro[filters.feeling].replace(/\.$/, "")}${party}.`
    : filters.taste
      ? `Villas in the ${filters.taste} taste${party}, each visited and chosen in person.`
      : `Our whole collection: ${count}, each visited and chosen in person.`;

  // The Filters button opens every filter in a sheet.
  const extras = (f: Filters): ExtraFilter[] =>
    [
      f.company && { key: "company", label: companyLabel[f.company], patch: { company: undefined } },
      ...(f.themes ?? []).map((t) => ({ key: `theme-${t}`, label: themeById[t].label, patch: { themes: f.themes?.filter((x) => x !== t) } })),
      f.adultsOnly && { key: "adults", label: "Adults only", patch: { adultsOnly: undefined } },
      ...(f.notCountries ?? []).map((n) => ({ key: `not-${n}`, label: `Not ${n}`, patch: { notCountries: f.notCountries?.filter((x) => x !== n) } })),
      ...(f.notThemes ?? []).map((t) => ({ key: `not-${t}`, label: `No ${themeById[t].label.toLowerCase()}`, patch: { notThemes: f.notThemes?.filter((x) => x !== t) } })),
      f.price && { key: "price", label: `${priceBands.find((b) => b.id === f.price)!.label} / week`, patch: { price: undefined } },
    ].filter(Boolean) as ExtraFilter[];

  // The feelings as a row of chips under the header.
  const tabHref = (feeling?: Filters["feeling"]) => {
    const query = toParams({ ...filters, feeling }).toString();
    return query ? `/collections?${query}` : "/collections";
  };
  const tabs = [
    { label: "All", to: tabHref(), active: !filters.feeling },
    ...feelings.map((f) => ({
      label: feelingName(f.id),
      to: tabHref(f.id),
      active: filters.feeling === f.id,
    })),
  ];

  // A phone or tablet's header: the mark at the left, the Filters icon at the right, a row of chips under it. Wider screens have
  // one row under the header, with a labelled Filters button.
  const openSheet = () => setSheet(true);
  const chosenCount = chosen.length > 0 && <span className="flex size-5 items-center justify-center bg-ink text-micro font-semibold text-canvas">{chosen.length}</span>;
  const filtersIcon = (
    <button type="button" onClick={openSheet} aria-haspopup="dialog" aria-label={chosen.length ? `Filters, ${chosen.length} chosen` : "Filters"} className="relative ml-auto -mr-2.5 flex size-11 shrink-0 items-center justify-center">
      <SlidersHorizontal className="size-6" strokeWidth={1.5} />
      {chosen.length > 0 && <span aria-hidden className="absolute right-1 top-1 flex size-4 items-center justify-center bg-ink text-micro font-semibold text-canvas">{chosen.length}</span>}
    </button>
  );
  const rowOnPage = (
    <ChipRow
      docked
      chips={tabs}
      label="Feelings"
      tone="sunk"
      className="border-b border-ink/10 max-lg:hidden"
      lead={
        <button
          type="button"
          onClick={openSheet}
          aria-haspopup="dialog"
          className="inline-flex h-10 shrink-0 items-center gap-2 border border-ink/15 bg-canvas px-6 text-small transition-colors duration-fast hover:border-ink/40"
        >
          <SlidersHorizontal className="size-4" strokeWidth={1.5} />
          Filters
          {chosenCount}
        </button>
      }
    />
  );

  const topSearch = (
    <StaySearchBar
      value={{ country: filters.country, from: filters.from, to: filters.to, guests: filters.guests }}
      onSubmit={(next) => update(next)}
    />
  );

  return (
    <PageLayout searchBar={topSearch} headerRow={filtersIcon} chipsRow={<ChipRow docked tone="sunk" chips={tabs} label="Feelings" />} desktopChipsRow={rowOnPage}>
      {sheet && (
        <FilterSheet
          filters={filters}
          extras={extras}
          onClose={() => setSheet(false)}
          onApply={(next) => {
            setFilters(next);
            setSheet(false);
          }}
        />
      )}
      <div className="pb-section">
        {/* On a phone the lit chip names the collection, so only its line is shown. */}
        <header className="px-gutter pb-4 pt-6 max-lg:hidden">
          <Text as="h1" variant="lead" balance>
            {heading}
          </Text>
          <Text as="p" variant="small" tone="soft" className="mt-2 max-w-2xl">
            {intro}
          </Text>
        </header>
        {/* A phone: the title as on a wider screen, its line, then the count with what narrows it. */}
        <div className="px-gutter pb-6 pt-6 lg:hidden">
          <Text as="h1" variant="lead" balance>
            {heading}
          </Text>
          <Text as="p" variant="small" className="mt-3 line-clamp-2 leading-snug text-ink-soft">
            {intro}
          </Text>
          <div className="mt-2 flex min-h-11 items-center justify-between gap-4">
            <Text as="p" variant="caption" tone="soft" aria-live="polite">
              {count}
            </Text>
            {chosen.length > 1 && (
              <button type="button" onClick={clearChosen} className="min-h-11 text-caption font-semibold underline underline-offset-4">
                Clear all
              </button>
            )}
          </div>
          {chosen.length > 0 && (
            <div role="group" aria-label="Chosen filters" className="mt-1 flex flex-wrap gap-2">
              {chosen.map((t) => (
                <RemoveChip key={t.key} label={t.label} onRemove={t.clear} />
              ))}
            </div>
          )}
        </div>
        <div className="px-gutter">
          {/* What is chosen, each removable; the choosing happens in the Filters sheet. */}
          {chosen.length > 0 && (
            <div role="group" aria-label="Chosen filters" className="flex flex-wrap gap-2 pb-2 max-lg:hidden">
              {chosen.map((t) => (
                <Token key={t.key} label={t.label} icon={t.icon} negative={t.negative} onClear={t.clear} />
              ))}
            </div>
          )}

          <div className="mt-6 max-lg:mt-0">
            {results.length > 0 && (
              <div role="group" aria-label={anyFilter ? title : heading}>
                {anyFilter && (
                  <Text variant="caption" tone="soft" className="mb-4 max-lg:hidden">
                    {count}
                  </Text>
                )}
                {phone ? (
                  <div className="flex flex-col gap-6">
                    {visible.map((villa, i) => (
                      <VillaFeedItem key={villa.id} villa={villa} priority={i < 2} />
                    ))}
                  </div>
                ) : (
                  <ListingGrid>
                    {visible.map((villa, i) => (
                      <VillaCardListing
                        key={villa.id}
                        villa={villa}
                        priority={i < 6}
                        // Villas added by "Show more" rise in, like the first page did on arrival.
                        className={i >= PAGE ? "animate-ds-rise" : undefined}
                      />
                    ))}
                  </ListingGrid>
                )}
              </div>
            )}
          </div>

          {results.length > shown && (
            <div className="mt-14 flex flex-col items-center gap-3 md:mt-16">
              <Text variant="caption" tone="soft">
                {shown} of {results.length} villas
              </Text>
              <Button variant="outline" shape="pill" onClick={() => setShown((n) => n + PAGE)}>
                Show {Math.min(PAGE, results.length - shown)} more
              </Button>
            </div>
          )}

          {results.length === 0 && (
            <div className="py-20 text-center">
              <Text variant="title" as="h2" className="mb-3">
                No villas match this combination
              </Text>
              <Text variant="body" tone="soft" className="mb-8">
                Loosen a filter, or write to us: we know houses beyond the collection.
              </Text>
              <Button variant="outline" shape="pill" onClick={() => setFilters({})}>
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default CollectionsPage;
