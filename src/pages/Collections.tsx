import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import FeelingIcon from "@/components/FeelingIcon";
import { VillaResult } from "@/components/VillaResult";
import { VibeStrip } from "@/components/VibeStrip";
import { feelingName } from "@/components/VillaFilterFields";
import { FeelingBurst } from "@/components/search/FeelingBurst";
import { BarDivider, ChoiceChip, Choices, Control, GuestsStepper, ResultsHeading, Token, VillaGrid } from "@/components/search/SearchParts";
import { euros, villaCount } from "@/components/search/format";
import { lineGap, lineStyle, lineTop } from "@/components/search/line";
import { feelings, tasteArchetypes } from "@/data/villas";
import { pickVibes, vibesHeading } from "@/data/vibes";
import { bedroomSteps, budgetSteps, companyLabel, countries, filterVillas, fromParams, mustHaves, priceBands, rankVillas, themeById, toParams, type Filters, type MustHave } from "@/lib/search";
import { Button, Container, Section, Text } from "@/design-system";

/**
 * Collections: the hero's search, as a page. The same line on top (what is being looked for, large and light),
 * the same quiet bar of what is chosen and the controls that change it, each opening its choices under the bar
 * as the hero's do (no drawer), then the vibe's moments and the villas that fit, in the same grid.
 */

// Only tastes the collection actually holds a villa for.
const offeredTastes = tasteArchetypes.filter((a) => filterVillas({ taste: a.name }).length > 0);

// Villas per page: three rows of four on desktop.
const PAGE = 12;

type Editing = "mood" | "taste" | "where" | "bedrooms" | "budget" | "must" | null;

const CollectionsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  // One set of filters, seeded from the URL (the home search links here) and written back to it, so a search can be shared.
  const [filters, setFilters] = useState<Filters>(() => fromParams(searchParams));
  // Which control's choices are showing under the bar.
  const [editing, setEditing] = useState<Editing>(null);
  const toggle = (which: Editing) => setEditing((e) => (e === which ? null : which));

  useEffect(() => setSearchParams(toParams(filters), { replace: true }), [filters, setSearchParams]);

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

  // The rest of what is chosen (some arrive with the home search's link), as tokens after the feeling and taste.
  const otherFilters = [
    filters.company && { key: "company", label: companyLabel[filters.company], clear: () => update({ company: undefined }) },
    filters.country && { key: "country", label: filters.country, clear: () => update({ country: undefined }) },
    filters.bedrooms && { key: "bedrooms", label: `${filters.bedrooms}+ bedrooms`, clear: () => update({ bedrooms: undefined }) },
    ...(filters.themes ?? []).map((t) => ({ key: `theme-${t}`, label: themeById[t].label, clear: () => update({ themes: filters.themes?.filter((x) => x !== t) }) })),
    filters.adultsOnly && { key: "adults", label: "Adults only", negative: true, clear: () => update({ adultsOnly: undefined }) },
    ...(filters.notCountries ?? []).map((c) => ({ key: `not-${c}`, label: `Not ${c}`, negative: true, clear: () => update({ notCountries: filters.notCountries?.filter((x) => x !== c) }) })),
    ...(filters.notThemes ?? []).map((t) => ({ key: `not-${t}`, label: `No ${themeById[t].label.toLowerCase()}`, negative: true, clear: () => update({ notThemes: filters.notThemes?.filter((x) => x !== t) }) })),
    filters.sort === "price" && { key: "sort", label: "Most accessible first", clear: () => update({ sort: undefined }) },
    filters.price && { key: "price", label: `${priceBands.find((b) => b.id === filters.price)!.label} / week`, clear: () => update({ price: undefined }) },
    ...(filters.must ?? []).map((id) => ({ key: id, label: mustHaves.find((m) => m.id === id)!.label, clear: () => update({ must: filters.must?.filter((m) => m !== id) }) })),
  ].filter(Boolean) as { key: string; label: string; negative?: boolean; clear: () => void }[];

  // Everything chosen, as the hero shows what it understood: removable tokens, the feeling and taste first.
  const tokens: { key: string; label: string; icon?: ReactNode; negative?: boolean; clear: () => void }[] = [
    ...(filters.feeling ? [{ key: "feeling", label: feelingName(filters.feeling), icon: <FeelingIcon id={filters.feeling} className="size-3.5" />, clear: () => update({ feeling: undefined }) }] : []),
    ...(filters.taste ? [{ key: "taste", label: filters.taste, clear: () => update({ taste: undefined }) }] : []),
    ...otherFilters,
  ];

  // The line, as the hero writes it: "I want to be inspired, for two"; a taste alone names itself.
  const sentence = filters.feeling
    ? `${feelings.find((f) => f.id === filters.feeling)!.label}${filters.company ? `, ${companyLabel[filters.company].toLowerCase()}` : ""}`
    : (filters.taste ?? "Discover by architectural taste");

  // As in the hero: a feeling or a party calls up its moments ("Inspired"), and the villas keep their own heading.
  const vibed = !!(filters.feeling || filters.company);
  const moods = useMemo(
    () => (vibed && results.length ? pickVibes({ feeling: filters.feeling, company: filters.company, themes: filters.themes ?? [], notThemes: filters.notThemes, adultsOnly: filters.adultsOnly }) : null),
    [vibed, results.length, filters.feeling, filters.company, filters.themes, filters.notThemes, filters.adultsOnly]
  );
  const vibeTitle = vibesHeading(filters.feeling, filters.company);
  const anyFilter = tokens.length > 0 || !!filters.guests || !!filters.maxPrice;
  const title = moods ? "Villas that fit" : vibed ? vibeTitle : anyFilter ? "Villas that fit" : "Every villa";

  const budgetShown = filters.maxPrice ? `Under ${euros(filters.maxPrice)}` : "Any";
  const count = villaCount(results.length);

  return (
    <PageLayout>
      {/* A moment of the chosen feeling, as the page opens on it or it is picked: its emoji, tossed up and gone. */}
      <FeelingBurst feeling={filters.feeling} />

      {/* The line sits where the hero's does: the same height from the top of the page, under the fixed navbar. */}
      <Section flush className="pb-section" style={{ paddingTop: `max(1.5rem, calc(${lineTop} - var(--ds-nav-h)))` }}>
        <Container>
          {/* The line, as the hero draws it at rest: what is being looked for, light grey. */}
          <div className="relative" style={{ containerType: "inline-size" }}>
            <h1 key={sentence} className="animate-fade-in text-balance text-center font-light text-ink-ghost" style={{ ...lineStyle(), lineHeight: 1.15 }}>
              {sentence}
            </h1>
          </div>

          {/* What is chosen, the controls that change it, and the count: one quiet line. */}
          <div role="group" aria-label="Refine" className="flex flex-col gap-3" style={{ marginTop: lineGap }}>
            <div className="no-scrollbar flex flex-wrap items-center gap-2 max-sm:-mx-2 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-2 max-sm:[&>*]:shrink-0">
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
              <Text as="span" variant="small" weight="semibold" aria-live="polite" className="ml-auto pl-2">
                {count}
              </Text>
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

          {/* The hero's spacing: the bar's 24px, then 24px between the moments and the villas. */}
          <div className="mt-6 flex flex-col gap-6">
            {moods && <VibeStrip key={vibeTitle} vibes={moods} title={vibeTitle} />}

            {results.length > 0 && (
              <div role="group" aria-label={title}>
                <ResultsHeading title={title} aside={count} />
                <VillaGrid>
                  {visible.map((villa, i) => (
                    <VillaResult
                      key={villa.id}
                      villa={villa}
                      priority={i < 8}
                      // Villas added by "Show more" rise in, like the first page did on arrival.
                      className={i >= PAGE ? "animate-ds-rise" : undefined}
                    />
                  ))}
                </VillaGrid>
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
        </Container>
      </Section>
    </PageLayout>
  );
};

export default CollectionsPage;
