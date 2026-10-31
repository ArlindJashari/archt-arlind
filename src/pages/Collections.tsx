import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import FeelingIcon from "@/components/FeelingIcon";
import { VillaFilterFields, feelingName } from "@/components/VillaFilterFields";
import { feelings, tasteArchetypes } from "@/data/villas";
import { villaProfiles } from "@/data/villaProfiles";
import { companyLabel, filterVillas, fromParams, mustHaves, priceBands, rankVillas, themeById, toParams, type Filters } from "@/lib/search";
import { Button, Container, Drawer, Eyebrow, PinTile, Section, Text, ToggleChip } from "@/design-system";

// Only tastes the collection actually holds a villa for.
const offeredTastes = tasteArchetypes.filter((a) => filterVillas({ taste: a.name }).length > 0);

/** A labelled row of filter chips that wraps instead of scrolling. */
const ChipRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div role="group" aria-label={label} className="flex flex-col gap-2 md:flex-row md:items-start md:gap-6">
    <Text as="span" variant="micro" tone="subtle" className="w-14 shrink-0 uppercase tracking-eyebrow md:pt-3">
      {label}
    </Text>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

// Villas per page: four rows of three on desktop.
const PAGE = 12;

const CollectionsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  // One set of filters, seeded from the URL (the home search links here) and written back to it, so a search can be shared.
  const [filters, setFilters] = useState<Filters>(() => fromParams(searchParams));
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => setSearchParams(toParams(filters), { replace: true }), [filters, setSearchParams]);

  const update = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const clearPractical = () => setFilters((f) => ({ taste: f.taste, feeling: f.feeling }));
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Best fits first, then shown a page at a time so a large collection never arrives all at once.
  const results = useMemo(() => rankVillas(filterVillas(filters), filters), [filters]);
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [filters]);
  const visible = results.slice(0, shown);
  const countWith = (patch: Partial<Filters>) => filterVillas({ ...filters, ...patch }).length;

  // The practical filters set in the drawer, as removable chips (taste and mood show in their own rows).
  const active = [
    filters.company && { key: "company", label: companyLabel[filters.company], clear: () => update({ company: undefined }) },
    filters.country && { key: "country", label: filters.country, clear: () => update({ country: undefined }) },
    filters.guests && { key: "guests", label: `Sleeps ${filters.guests}+`, clear: () => update({ guests: undefined }) },
    filters.bedrooms && { key: "bedrooms", label: `${filters.bedrooms}+ bedrooms`, clear: () => update({ bedrooms: undefined }) },
    ...(filters.themes ?? []).map((t) => ({ key: `theme-${t}`, label: themeById[t].label, clear: () => update({ themes: filters.themes?.filter((x) => x !== t) }) })),
    filters.adultsOnly && { key: "adults", label: "Adults only", clear: () => update({ adultsOnly: undefined }) },
    ...(filters.notCountries ?? []).map((c) => ({ key: `not-${c}`, label: `Not ${c}`, clear: () => update({ notCountries: filters.notCountries?.filter((x) => x !== c) }) })),
    ...(filters.notThemes ?? []).map((t) => ({ key: `not-${t}`, label: `No ${themeById[t].label.toLowerCase()}`, clear: () => update({ notThemes: filters.notThemes?.filter((x) => x !== t) }) })),
    filters.sort === "price" && { key: "sort", label: "Most accessible first", clear: () => update({ sort: undefined }) },
    filters.maxPrice && { key: "max", label: `Under €${Math.round(filters.maxPrice / 1000)}k / week`, clear: () => update({ maxPrice: undefined }) },
    filters.price && { key: "price", label: `${priceBands.find((b) => b.id === filters.price)!.label} / week`, clear: () => update({ price: undefined }) },
    ...(filters.must ?? []).map((id) => ({ key: id, label: mustHaves.find((m) => m.id === id)!.label, clear: () => update({ must: filters.must?.filter((m) => m !== id) }) })),
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const count = `${results.length} ${results.length === 1 ? "villa" : "villas"}`;

  return (
    <PageLayout>
      <Section flush className="pb-8 pt-10 md:pb-10 md:pt-14">
        <Container>
          <Eyebrow className="mb-3">Collections</Eyebrow>
          <Text variant="headline" as="h1" balance>
            Discover by architectural taste
          </Text>

          <div className="mt-8 flex flex-col gap-4 border-t border-ink/10 pt-6 md:mt-10">
            <ChipRow label="Taste">
              <ToggleChip pressed={!filters.taste} onClick={() => update({ taste: undefined })}>
                All
              </ToggleChip>
              {offeredTastes.map((a) => (
                <ToggleChip
                  key={a.name}
                  pressed={filters.taste === a.name}
                  disabled={filters.taste !== a.name && !countWith({ taste: a.name })}
                  onClick={() => update({ taste: filters.taste === a.name ? undefined : a.name })}
                >
                  {a.name}
                </ToggleChip>
              ))}
            </ChipRow>
            <ChipRow label="Mood">
              <ToggleChip pressed={!filters.feeling} onClick={() => update({ feeling: undefined })}>
                All
              </ToggleChip>
              {feelings.map((f) => (
                <ToggleChip
                  key={f.id}
                  pressed={filters.feeling === f.id}
                  disabled={filters.feeling !== f.id && !countWith({ feeling: f.id })}
                  onClick={() => update({ feeling: filters.feeling === f.id ? undefined : f.id })}
                >
                  <FeelingIcon id={f.id} />
                  {feelingName(f.id)}
                </ToggleChip>
              ))}
            </ChipRow>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-5">
            <Text variant="small" weight="semibold" aria-live="polite" className="mr-2">
              {count}
            </Text>
            {active.map((c) => (
              <ToggleChip key={c.key} pressed onClick={c.clear} aria-label={`Remove ${c.label}`} className="h-8 animate-ds-pop text-caption">
                {c.label}
                <X className="size-3" />
              </ToggleChip>
            ))}
            <Button variant="ghost" size="sm" shape="pill" className="ml-auto" onClick={() => setDrawerOpen(true)} aria-label={`More filters${active.length ? `, ${active.length} on` : ""}`}>
              <SlidersHorizontal className="size-3.5" />
              More filters
              {active.length > 0 && (
                <span key={active.length} className="flex size-4 animate-ds-pop items-center justify-center rounded-full bg-ink text-micro text-canvas">
                  {active.length}
                </span>
              )}
            </Button>
          </div>
        </Container>
      </Section>

      <Section flush className="pb-section">
        <Container>
          {results.length > 0 ? (
            // A straight grid: one crop for every villa, rows that line up, the name always in view.
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
              {visible.map((villa, i) => {
                const profile = villaProfiles[villa.id];
                return (
                  <PinTile
                    key={villa.id}
                    captionBelow
                    to={`/villa/${villa.id}`}
                    src={villa.image}
                    alt={villa.name}
                    title={villa.name}
                    meta={`${villa.location}, ${villa.country}`}
                    facts={[`Sleeps ${villa.guests}`, `${villa.bedrooms} bedrooms`, ...(profile?.traits ?? [])]}
                    price={villa.priceFrom ? `From €${villa.priceFrom.toLocaleString()} / week` : "Price on request"}
                    tag={villa.archetype}
                    ratio={4 / 3}
                    priority={i < 6}
                    // Villas added by "Show more" rise in, like the first page did on arrival.
                    className={i >= PAGE ? "animate-ds-rise" : undefined}
                  />
                );
              })}
            </div>
          ) : null}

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
                Loosen a filter, or let our concierge search beyond the collection.
              </Text>
              <Button variant="outline" shape="pill" onClick={() => setFilters({})}>
                Clear filters
              </Button>
            </div>
          )}
        </Container>
      </Section>

      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        title="More filters"
        footer={
          <>
            <Button variant="ghost" shape="pill" onClick={clearPractical} disabled={!active.length}>
              Clear all
            </Button>
            <Button shape="pill" onClick={closeDrawer}>
              <span>
                Show{" "}
                <span key={results.length} className="inline-block animate-ds-pop tabular-nums">
                  {count}
                </span>
              </span>
            </Button>
          </>
        }
      >
        <VillaFilterFields value={filters} onChange={update} withMood={false} />
      </Drawer>
    </PageLayout>
  );
};

export default CollectionsPage;
