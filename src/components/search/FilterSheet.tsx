import { useState } from "react";
import { ArrowUpDown, BedDouble, Compass, ListChecks, Tags, Wallet } from "lucide-react";
import { BottomSheet, Button, SheetChip, SheetSection } from "@/design-system";
import { euros, villaCount } from "@/components/search/format";
import { tasteArchetypes } from "@/data/villas";
import { bedroomSteps, budgetSteps, filterVillas, mustHaves, type Filters, type MustHave } from "@/lib/search";

const offeredTastes = tasteArchetypes.filter((a) => filterVillas({ taste: a.name }).length > 0);

/** Something chosen that the sheet has no group for (it arrived with a search): removable here. */
export interface ExtraFilter {
  key: string;
  label: string;
  patch: Partial<Filters>;
}

const topBarKeys = new Set(["feeling", "country", "from", "to", "guests"]);

/**
 * Collections' secondary filters in a Soho sheet (Sort by, Bedrooms, Budget, Taste, Must-haves).
 * Primary trip controls (Where, Dates, Guests) live in the top StaySearchBar.
 */
export const FilterSheet = ({ filters, extras, onApply, onClose }: { filters: Filters; extras: (f: Filters) => ExtraFilter[]; onApply: (f: Filters) => void; onClose: () => void }) => {
  const [draft, setDraft] = useState(filters);
  const set = (patch: Partial<Filters>) => setDraft((f) => ({ ...f, ...patch }));
  const must = draft.must ?? [];
  const toggleMust = (id: MustHave) => set({ must: must.includes(id) ? must.filter((m) => m !== id) : [...must, id] });
  const none = (patch: Partial<Filters>) => !filterVillas({ ...draft, ...patch }).length;
  const also = extras(draft);
  const matches = filterVillas(draft).length;
  const canClear = Object.entries(draft).some(([key, v]) => !topBarKeys.has(key) && (Array.isArray(v) ? v.length : v));

  return (
    <BottomSheet
      title="Filter & Sort"
      onClose={onClose}
      // Preserve the feeling tab and top-bar trip controls (Where, Dates, Guests) when clearing secondary filters.
      onClear={() => setDraft({ feeling: draft.feeling, country: draft.country, from: draft.from, to: draft.to, guests: draft.guests })}
      canClear={canClear}
      footer={
        <Button size="lg" className="w-full" disabled={!matches} onClick={() => onApply(draft)} aria-live="polite">
          {matches ? `Show ${villaCount(matches)}` : "No villas match"}
        </Button>
      }
    >
      <SheetSection title="Sort by" columns={2} icon={<ArrowUpDown className="size-4" strokeWidth={1.5} />}>
        <SheetChip pressed={!draft.sort} onClick={() => set({ sort: undefined })}>
          Relevance
        </SheetChip>
        <SheetChip pressed={draft.sort === "price"} onClick={() => set({ sort: "price" })}>
          Most accessible
        </SheetChip>
      </SheetSection>
      <SheetSection title="Bedrooms" columns={6} icon={<BedDouble className="size-4" strokeWidth={1.5} />}>
        <SheetChip pressed={!draft.bedrooms} onClick={() => set({ bedrooms: undefined })}>
          Any
        </SheetChip>
        {bedroomSteps.map((b) => (
          <SheetChip key={b} pressed={draft.bedrooms === b} empty={none({ bedrooms: b })} onClick={() => set({ bedrooms: b })}>
            {b}+
          </SheetChip>
        ))}
      </SheetSection>
      <SheetSection title="Budget a week" columns={4} icon={<Wallet className="size-4" strokeWidth={1.5} />}>
        <SheetChip pressed={!draft.maxPrice} onClick={() => set({ maxPrice: undefined })}>
          Any
        </SheetChip>
        {budgetSteps.map((b) => (
          <SheetChip key={b} pressed={draft.maxPrice === b} onClick={() => set({ maxPrice: b, price: undefined })}>
            Under {euros(b)}
          </SheetChip>
        ))}
      </SheetSection>
      <SheetSection title="Taste" columns={2} icon={<Compass className="size-4" strokeWidth={1.5} />}>
        <SheetChip pressed={!draft.taste} onClick={() => set({ taste: undefined })}>
          Any
        </SheetChip>
        {offeredTastes.map((a) => (
          <SheetChip key={a.name} pressed={draft.taste === a.name} empty={none({ taste: a.name })} onClick={() => set({ taste: a.name })}>
            {a.name}
          </SheetChip>
        ))}
      </SheetSection>
      <SheetSection title="Must-haves" columns={2} icon={<ListChecks className="size-4" strokeWidth={1.5} />}>
        {mustHaves.map((m) => (
          <SheetChip key={m.id} pressed={must.includes(m.id)} empty={none({ must: [...must, m.id] })} onClick={() => toggleMust(m.id)}>
            {m.label}
          </SheetChip>
        ))}
      </SheetSection>
      {also.length > 0 && (
        <SheetSection title="Also chosen" icon={<Tags className="size-4" strokeWidth={1.5} />}>
          {also.map((x) => (
            <SheetChip key={x.key} pressed onClick={() => set(x.patch)}>
              {x.label} ×
            </SheetChip>
          ))}
        </SheetSection>
      )}
    </BottomSheet>
  );
};
