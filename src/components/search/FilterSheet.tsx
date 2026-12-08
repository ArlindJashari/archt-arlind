import { useState } from "react";
import { BottomSheet, SheetChip, SheetSection, cn } from "@/design-system";
import { euros } from "@/components/search/format";
import { tasteArchetypes } from "@/data/villas";
import { bedroomSteps, budgetSteps, countries, filterVillas, mustHaves, type Filters, type MustHave } from "@/lib/search";

const offeredTastes = tasteArchetypes.filter((a) => filterVillas({ taste: a.name }).length > 0);
const guestSteps = [2, 4, 6, 8, 10, 12];

/** Something chosen that the sheet has no group for (it arrived with a search): removable here. */
export interface ExtraFilter {
  key: string;
  label: string;
  patch: Partial<Filters>;
}

/** Collections' filters on a phone. Choices are held in the sheet until Apply; closing leaves the page as it was. */
export const FilterSheet = ({ filters, extras, onApply, onClose }: { filters: Filters; extras: (f: Filters) => ExtraFilter[]; onApply: (f: Filters) => void; onClose: () => void }) => {
  const [draft, setDraft] = useState(filters);
  const set = (patch: Partial<Filters>) => setDraft((f) => ({ ...f, ...patch }));
  const must = draft.must ?? [];
  const toggleMust = (id: MustHave) => set({ must: must.includes(id) ? must.filter((m) => m !== id) : [...must, id] });
  const none = (patch: Partial<Filters>) => !filterVillas({ ...draft, ...patch }).length;
  const also = extras(draft);
  const guests = draft.guests && !guestSteps.includes(draft.guests) ? [...guestSteps, draft.guests].sort((a, b) => a - b) : guestSteps;
  const canClear = Object.entries(draft).some(([key, v]) => key !== "feeling" && (Array.isArray(v) ? v.length : v));

  return (
    <BottomSheet
      title="Filter & Sort"
      onClose={onClose}
      // The feeling is the tab above the page, not a filter of this sheet.
      onClear={() => setDraft({ feeling: draft.feeling })}
      canClear={canClear}
      footer={
        <button type="button" onClick={() => onApply(draft)} className={cn("flex h-12 w-full items-center justify-center rounded-action bg-ink text-body font-semibold text-canvas")}>
          Apply
        </button>
      }
    >
      <SheetSection title="Sort by">
        <SheetChip pressed={!draft.sort} onClick={() => set({ sort: undefined })}>
          Relevance
        </SheetChip>
        <SheetChip pressed={draft.sort === "price"} onClick={() => set({ sort: "price" })}>
          Most accessible
        </SheetChip>
      </SheetSection>
      <SheetSection title="Where">
        <SheetChip pressed={!draft.country} onClick={() => set({ country: undefined })}>
          Anywhere
        </SheetChip>
        {countries.map((c) => (
          <SheetChip key={c} pressed={draft.country === c} empty={none({ country: c })} onClick={() => set({ country: c })}>
            {c}
          </SheetChip>
        ))}
      </SheetSection>
      <SheetSection title="Guests">
        <SheetChip pressed={!draft.guests} onClick={() => set({ guests: undefined })}>
          Any
        </SheetChip>
        {guests.map((g) => (
          <SheetChip key={g} pressed={draft.guests === g} empty={none({ guests: g })} onClick={() => set({ guests: g })}>
            {g}
          </SheetChip>
        ))}
      </SheetSection>
      <SheetSection title="Bedrooms">
        <SheetChip pressed={!draft.bedrooms} onClick={() => set({ bedrooms: undefined })}>
          Any
        </SheetChip>
        {bedroomSteps.map((b) => (
          <SheetChip key={b} pressed={draft.bedrooms === b} empty={none({ bedrooms: b })} onClick={() => set({ bedrooms: b })}>
            {b}+
          </SheetChip>
        ))}
      </SheetSection>
      <SheetSection title="Budget a week">
        <SheetChip pressed={!draft.maxPrice} onClick={() => set({ maxPrice: undefined })}>
          Any
        </SheetChip>
        {budgetSteps.map((b) => (
          <SheetChip key={b} pressed={draft.maxPrice === b} onClick={() => set({ maxPrice: b, price: undefined })}>
            Under {euros(b)}
          </SheetChip>
        ))}
      </SheetSection>
      <SheetSection title="Taste">
        <SheetChip pressed={!draft.taste} onClick={() => set({ taste: undefined })}>
          Any
        </SheetChip>
        {offeredTastes.map((a) => (
          <SheetChip key={a.name} pressed={draft.taste === a.name} empty={none({ taste: a.name })} onClick={() => set({ taste: a.name })}>
            {a.name}
          </SheetChip>
        ))}
      </SheetSection>
      <SheetSection title="Must-haves">
        {mustHaves.map((m) => (
          <SheetChip key={m.id} pressed={must.includes(m.id)} empty={none({ must: [...must, m.id] })} onClick={() => toggleMust(m.id)}>
            {m.label}
          </SheetChip>
        ))}
      </SheetSection>
      {also.length > 0 && (
        <SheetSection title="Also chosen">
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
