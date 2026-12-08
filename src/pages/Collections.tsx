import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import FeelingIcon from "@/components/FeelingIcon";
import { VillaCardListing, VillaFeedItem } from "@/components/VillaResult";
import { feelingName } from "@/components/VillaFilterFields";
import { BarDivider, ChoiceChip, Choices, Control, GuestsStepper, Token } from "@/components/search/SearchParts";
import { FilterSheet, type ExtraFilter } from "@/components/search/FilterSheet";
import { euros, villaCount } from "@/components/search/format";
import { feelings, tasteArchetypes } from "@/data/villas";
import { feelingIntro } from "@/data/feelingIntros";
import { bedroomSteps, budgetSteps, companyLabel, countries, filterVillas, fromParams, mustHaves, priceBands, rankVillas, themeById, toParams, type Filters, type MustHave } from "@/lib/search";
import { Button, ListingGrid, ListingHeader, Text, usePhone } from "@/design-system";

/**
 * Collections: the hero's search, as a page. The same line on top (what is being looked for, large and light),
 * the same quiet bar of what is chosen and the controls that change it, each opening its choices under the bar
 * as the hero's do (no drawer), then the villas that fit as listing cards.
 */

// Only tastes the collection actually holds a villa for.
const offeredTastes = tasteArchetypes.filter((a) => filterVillas({ taste: a.name }).length > 0);

// Villas per page: four rows of three on desktop.
const PAGE = 12;

type Editing = "mood" | "taste" | "where" | "bedrooms" | "budget" | "must" | null;

const CollectionsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const phone = usePhone();
  // One set of filters, seeded from the URL (the home search links here) and written back to it, so a search can be shared.
  const [filters, setFilters] = useState<Filters>(() => fromParams(searchParams));
  // Which control's choices are showing under the bar.
  const [editing, setEditing] = useState<Editing>(null);
  const [sheet, setSheet] = useState(false);
  const toggle = (which: Editing) => setEditing((e) => (e === which ? null : which));

  useEffect(() => setSearchParams(toParams(filters), { replace: true }), [filters, setSearchParams]);
  // A tab or a link to this page changes the address under it: read the filters again.
  const address = searchParams.toString();
  const [seen, setSeen] = useState(address);
  if (address !== seen) {
    setSeen(address);
    if (address !== toParams(filters).toString()) setFilters(fromParams(searchParams));
  }

  const update = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  // Picking a choice sets it and folds the row away.
  const choose = (patch: Partial<Filters>) => {
    update(patch);
    setEditing(null);
  };
  // Must-haves are several at once: a pick toggles and the row stays open.
  const must = filters.must ?? [];
  const toggleMust = (id: MustHave) => update({ must: must.includes(id) ? must.filter((m) => m !== id) : [...must, id] });

  // Best fits first, then shown a page at a time so a large collection never arrives all at once.
  const results = useMemo(() => rankVillas(filterVillas(filters), filters), [filters]);
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [filters]);
  const visible = results.slice(0, shown);
  const countWith = (patch: Partial<Filters>) => filterVillas({ ...filters, ...patch }).length;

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

  const tokens: { key: string; label: string; icon?: ReactNode; negative?: boolean; clear: () => void }[] = otherFilters;

  const anyFilter = tokens.length > 0 || !!(filters.feeling || filters.taste || filters.country || filters.bedrooms || filters.guests || filters.maxPrice);
  // With nothing chosen, the page title already says "Every villa", so the villas go without a heading of their own.
  const title = "Villas that fit";

  const budgetShown = filters.maxPrice ? `Under ${euros(filters.maxPrice)}` : "Any";
  const count = villaCount(results.length);

  // The page's title: the feeling's name ("Celebrate"), else the taste's, else the whole collection; and a line
  // about it, mentioning who is coming when that is set.
  const filtered = !!(filters.feeling || filters.taste);
  const heading = filters.feeling ? feelingName(filters.feeling) : (filters.taste ?? "Every villa");
  const party = filters.company ? `, ${companyLabel[filters.company].toLowerCase()}` : "";
  const intro = filters.feeling
    ? `${feelingIntro[filters.feeling].replace(/\.$/, "")}${party}.`
    : filters.taste
      ? `Villas in the ${filters.taste} taste${party}, each visited and chosen in person.`
      : `Our whole collection: ${count}, each visited and chosen in person.`;

  // Phones, as Unsplash: one button beside the search opens every filter in a sheet.
  const extras = (f: Filters): ExtraFilter[] =>
    [
      f.company && { key: "company", label: companyLabel[f.company], patch: { company: undefined } },
      ...(f.themes ?? []).map((t) => ({ key: `theme-${t}`, label: themeById[t].label, patch: { themes: f.themes?.filter((x) => x !== t) } })),
      f.adultsOnly && { key: "adults", label: "Adults only", patch: { adultsOnly: undefined } },
      ...(f.notCountries ?? []).map((n) => ({ key: `not-${n}`, label: `Not ${n}`, patch: { notCountries: f.notCountries?.filter((x) => x !== n) } })),
      ...(f.notThemes ?? []).map((t) => ({ key: `not-${t}`, label: `No ${themeById[t].label.toLowerCase()}`, patch: { notThemes: f.notThemes?.filter((x) => x !== t) } })),
      f.price && { key: "price", label: `${priceBands.find((b) => b.id === f.price)!.label} / week`, patch: { price: undefined } },
    ].filter(Boolean) as ExtraFilter[];
  const filterButton = (
    <button type="button" onClick={() => setSheet(true)} aria-label={anyFilter ? "Filter and sort (filters on)" : "Filter and sort"} aria-haspopup="dialog" className="relative -mr-2 flex size-11 shrink-0 items-center justify-center">
      <SlidersHorizontal className="size-6" strokeWidth={1.5} />
      {(tokens.length > 0 || filters.taste || filters.country || filters.bedrooms || filters.guests || filters.maxPrice) && <span aria-hidden className="absolute right-1.5 top-1.5 size-2 rounded-pill bg-ink" />}
    </button>
  );

  // Phones: the feelings as tabs under the search, in place of the Mood control.
  const tabHref = (feeling?: Filters["feeling"]) => {
    const query = toParams({ ...filters, feeling }).toString();
    return query ? `/collections?${query}` : "/collections";
  };
  const tabs = [{ label: "All", to: tabHref(), active: !filters.feeling }, ...feelings.map((f) => ({ label: feelingName(f.id), to: tabHref(f.id), active: filters.feeling === f.id }))];

  return (
    <PageLayout tabs={tabs} searchAction={filterButton}>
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
        {/* On a phone the lit tab names the collection, so only its line is shown. */}
        <ListingHeader key={heading} title={heading} lead={intro} quietTitle={!!filters.feeling || !filters.taste}>
          {/* The way back up, once inside a collection (the title already says which one). */}
          {filtered && (
            <Link to="/collections" className="mb-3 inline-flex items-center gap-1.5 text-caption text-ink-soft underline-offset-4 hover:text-ink hover:underline max-sm:hidden">
              <ArrowLeft className="size-3.5" />
              Collections
            </Link>
          )}
        </ListingHeader>
        <div className="px-6 max-sm:px-gutter">
          {/* What is chosen, the controls that change it, and the count: one quiet line. */}
          {!phone && (
            <div role="group" aria-label="Refine" className="flex flex-col gap-3 border-t border-ink/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {tokens.map((t) => (
                  <Token key={t.key} label={t.label} icon={t.icon} negative={t.negative} onClear={t.clear} />
                ))}
                {tokens.length > 0 && <BarDivider />}
                <Control label="Mood" value={filters.feeling ? feelingName(filters.feeling) : "Any"} open={editing === "mood"} onToggle={() => toggle("mood")} />
                <Control label="Taste" value={filters.taste ?? "Any"} open={editing === "taste"} onToggle={() => toggle("taste")} />
                <Control label="Where" value={filters.country ?? "Anywhere"} open={editing === "where"} onToggle={() => toggle("where")} />
                <GuestsStepper value={filters.guests} onChange={(guests) => update({ guests: guests ?? undefined })} />
                <Control label="Bedrooms" value={filters.bedrooms ? `${filters.bedrooms}+` : "Any"} open={editing === "bedrooms"} onToggle={() => toggle("bedrooms")} />
                <Control label="Budget" value={budgetShown} open={editing === "budget"} onToggle={() => toggle("budget")} />
                <Control label="Must-haves" value={must.length || "Any"} open={editing === "must"} onToggle={() => toggle("must")} />
              </div>

              {editing === "mood" && (
                <Choices>
                  <ChoiceChip pressed={!filters.feeling} onClick={() => choose({ feeling: undefined })}>
                    Any
                  </ChoiceChip>
                  {feelings.map((f) => (
                    <ChoiceChip key={f.id} pressed={filters.feeling === f.id} empty={filters.feeling !== f.id && !countWith({ feeling: f.id })} onClick={() => choose({ feeling: f.id })}>
                      <FeelingIcon id={f.id} className="size-3.5" />
                      {feelingName(f.id)}
                    </ChoiceChip>
                  ))}
                </Choices>
              )}
              {editing === "taste" && (
                <Choices>
                  <ChoiceChip pressed={!filters.taste} onClick={() => choose({ taste: undefined })}>
                    Any
                  </ChoiceChip>
                  {offeredTastes.map((a) => (
                    <ChoiceChip key={a.name} pressed={filters.taste === a.name} empty={filters.taste !== a.name && !countWith({ taste: a.name })} onClick={() => choose({ taste: a.name })}>
                      {a.name}
                    </ChoiceChip>
                  ))}
                </Choices>
              )}
              {editing === "where" && (
                <Choices>
                  <ChoiceChip pressed={!filters.country} onClick={() => choose({ country: undefined })}>
                    Anywhere
                  </ChoiceChip>
                  {countries.map((c) => (
                    <ChoiceChip key={c} pressed={filters.country === c} empty={filters.country !== c && !countWith({ country: c })} onClick={() => choose({ country: c })}>
                      {c}
                    </ChoiceChip>
                  ))}
                </Choices>
              )}
              {editing === "bedrooms" && (
                <Choices>
                  <ChoiceChip pressed={!filters.bedrooms} onClick={() => choose({ bedrooms: undefined })}>
                    Any
                  </ChoiceChip>
                  {bedroomSteps.map((b) => (
                    <ChoiceChip key={b} pressed={filters.bedrooms === b} empty={filters.bedrooms !== b && !countWith({ bedrooms: b })} onClick={() => choose({ bedrooms: b })}>
                      {b}+
                    </ChoiceChip>
                  ))}
                </Choices>
              )}
              {editing === "must" && (
                <Choices>
                  {mustHaves.map((m) => {
                    const on = must.includes(m.id);
                    return (
                      <ChoiceChip key={m.id} pressed={on} empty={!on && !countWith({ must: [...must, m.id] })} onClick={() => toggleMust(m.id)}>
                        {m.label}
                      </ChoiceChip>
                    );
                  })}
                </Choices>
              )}
              {editing === "budget" && (
                <Choices>
                  <ChoiceChip pressed={!filters.maxPrice} onClick={() => choose({ maxPrice: undefined })}>
                    Any
                  </ChoiceChip>
                  {budgetSteps.map((b) => (
                    <ChoiceChip key={b} pressed={filters.maxPrice === b} onClick={() => choose({ maxPrice: b, price: undefined })}>
                      Under {euros(b)} / week
                    </ChoiceChip>
                  ))}
                  {/* A budget that came in with the link and is not one of the steps stays shown, as it was put. */}
                  {filters.maxPrice && !(budgetSteps as readonly number[]).includes(filters.maxPrice) && (
                    <ChoiceChip pressed onClick={() => setEditing(null)}>
                      {budgetShown}
                    </ChoiceChip>
                  )}
                </Choices>
              )}
            </div>
          )}

          <div className="mt-6 max-sm:mt-2">
            {results.length > 0 && (
              <div role="group" aria-label={anyFilter ? title : heading}>
                {anyFilter && (
                  <Text variant="caption" tone="soft" className="mb-4" aria-live="polite">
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
