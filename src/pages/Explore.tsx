import { useState, useMemo, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import VillaCard from "@/components/VillaCard";
import FeelingIcon from "@/components/FeelingIcon";
import { villas, tasteArchetypes, feelings, type TasteArchetype, type Feeling } from "@/data/villas";
import { Button, Container, PageHeader, Section, Text, ToggleChip } from "@/design-system";

const ratios = [1.3, 1.05, 1.3, 1.05, 1.2, 1.3];

const FilterGroup = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <Text variant="small" weight="semibold" className="mb-3">
      {label}
    </Text>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

const ExplorePage = () => {
  const [searchParams] = useSearchParams();
  const initialTaste = searchParams.get("taste") as TasteArchetype | null;
  const initialFeeling = searchParams.get("feeling") as Feeling | null;

  const [selectedTaste, setSelectedTaste] = useState<TasteArchetype | null>(initialTaste);
  const [selectedFeeling, setSelectedFeeling] = useState<Feeling | null>(initialFeeling);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(searchParams.get("country"));
  const [minGuests, setMinGuests] = useState<number | null>(Number(searchParams.get("guests")) || null);

  const filtered = useMemo(() => {
    let result = villas;
    if (selectedCountry) result = result.filter((v) => v.country === selectedCountry);
    if (minGuests) result = result.filter((v) => v.guests >= minGuests);
    if (selectedTaste) result = result.filter((v) => v.archetype === selectedTaste || v.secondaryArchetype === selectedTaste);
    if (selectedFeeling) result = result.filter((v) => v.feelings.includes(selectedFeeling));
    return result;
  }, [selectedTaste, selectedFeeling, selectedCountry, minGuests]);

  const countries = useMemo(() => [...new Set(villas.map((v) => v.country))].sort(), []);

  const clearAll = () => {
    setSelectedTaste(null);
    setSelectedFeeling(null);
    setSelectedCountry(null);
    setMinGuests(null);
  };

  return (
    <PageLayout>
      <Section className="pb-10 md:pb-12">
        <Container>
          <PageHeader
            eyebrow="Explore"
            title="Discover by architectural taste"
            lead="Begin with the kind of space that speaks to you. Refine by feeling, then by practicalities."
            className="mb-10 md:mb-12"
          />

          <div className="flex flex-col gap-7">
            <FilterGroup label="Taste archetype">
              <ToggleChip pressed={!selectedTaste} onClick={() => setSelectedTaste(null)}>
                All
              </ToggleChip>
              {tasteArchetypes.map((a) => (
                <ToggleChip key={a.name} pressed={selectedTaste === a.name} onClick={() => setSelectedTaste(a.name)}>
                  {a.name}
                </ToggleChip>
              ))}
            </FilterGroup>

            <FilterGroup label="Country">
              <ToggleChip pressed={!selectedCountry} onClick={() => setSelectedCountry(null)}>
                All
              </ToggleChip>
              {countries.map((c) => (
                <ToggleChip key={c} pressed={selectedCountry === c} onClick={() => setSelectedCountry(c)}>
                  {c}
                </ToggleChip>
              ))}
            </FilterGroup>

            <FilterGroup label="Experience">
              <ToggleChip pressed={!selectedFeeling} onClick={() => setSelectedFeeling(null)}>
                All
              </ToggleChip>
              {feelings.map((f) => (
                <ToggleChip key={f.id} pressed={selectedFeeling === f.id} onClick={() => setSelectedFeeling(f.id)}>
                  <FeelingIcon id={f.id} className="size-4" />
                  {f.label.replace("I want to ", "").replace("I want ", "")}
                </ToggleChip>
              ))}
            </FilterGroup>
          </div>
        </Container>
      </Section>

      <Section className="pt-0 md:pt-0">
        <Container>
          <div className="mb-8 flex flex-wrap items-center gap-4 border-t border-ink/10 pt-8">
            <Text variant="small" tone="soft" aria-live="polite">
              {filtered.length} villa{filtered.length !== 1 ? "s" : ""} found
            </Text>
            {minGuests && (
              <ToggleChip pressed onClick={() => setMinGuests(null)} aria-label="Remove guest filter" className="h-8 text-caption">
                Sleeps {minGuests}+ guests ✕
              </ToggleChip>
            )}
          </div>

          <div className="grid grid-cols-1 items-start gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((villa, i) => (
              <VillaCard key={villa.id} villa={villa} showDescription ratio={ratios[i % ratios.length]} className="w-full" />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="py-20 text-center">
              <Text variant="headline" as="h2" className="mb-4">
                No villas match this combination
              </Text>
              <Text variant="body" tone="soft" className="mb-8">
                Try adjusting your filters to discover more options.
              </Text>
              <Button variant="outline" onClick={clearAll}>
                Clear filters
              </Button>
            </div>
          )}
        </Container>
      </Section>
    </PageLayout>
  );
};

export default ExplorePage;
