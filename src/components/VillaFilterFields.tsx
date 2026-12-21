import type { ReactNode } from "react";
import { BedDouble, Compass, Heart, ListChecks, MapPin, Sparkles, Users, Wallet } from "lucide-react";
import { feelings, tasteArchetypes, type Feeling } from "@/data/villas";
import {
  bedroomSteps,
  countries,
  filterVillas,
  mustHaves,
  priceBands,
  type Filters,
  type MustHave,
} from "@/lib/search";
import FeelingIcon from "@/components/FeelingIcon";
import { Stepper, Text, ToggleChip } from "@/design-system";

export const feelingName = (id: Feeling) =>
  feelings
    .find((f) => f.id === id)!
    .label.replace(/^I want (to )?/, "")
    .replace(/^\w/, (c) => c.toUpperCase());

/** One labelled block; `fromWords` marks a value a typed search line set. */
const Group = ({
  label,
  icon,
  fromWords,
  children,
}: {
  label: string;
  icon?: ReactNode;
  fromWords?: boolean;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-3 border-t border-ink/10 pt-5 first:border-t-0 first:pt-0">
    <div className="flex items-center justify-between gap-3">
      <Text variant="small" weight="semibold" className="inline-flex items-center gap-2">
        {icon && <span className="shrink-0 text-ink-soft" aria-hidden>{icon}</span>}
        <span>{label}</span>
      </Text>
      {fromWords && (
        <Text
          as="span"
          variant="caption"
          tone="soft"
          className="inline-flex animate-ds-pop items-center gap-1"
        >
          <Sparkles className="size-3" />
          From your words
        </Text>
      )}
    </div>
    {children}
  </div>
);

const Chips = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap gap-2">{children}</div>
);

export interface VillaFilterFieldsProps {
  value: Filters;
  /** A patch; `undefined` on a key clears that filter. */
  onChange: (patch: Partial<Filters>) => void;
  /** The guests block. Defaults to one guest stepper; the hero passes adults, children and infants. */
  who?: ReactNode;
  fromWords?: Partial<Record<"feeling" | "country" | "guests", boolean>>;
  /** Also offer the taste archetypes (Collections, where the mood has its own row of pills instead). */
  withTaste?: boolean;
  /** Leave out the mood block when the page shows it elsewhere. */
  withMood?: boolean;
}

/**
 * The practical villa filters (mood, where, who, bedrooms, budget, must-haves), shared by the hero search
 * panel and the Collections drawer. An option that would leave no villa is shown but disabled.
 */
export const VillaFilterFields = ({
  value,
  onChange,
  who,
  fromWords = {},
  withTaste = false,
  withMood = true,
}: VillaFilterFieldsProps) => {
  const countWith = (patch: Partial<Filters>) =>
    filterVillas({ ...value, ...patch }).length;
  const must = value.must ?? [];
  const toggleMust = (id: MustHave) =>
    onChange({
      must: must.includes(id) ? must.filter((m) => m !== id) : [...must, id],
    });

  return (
    <div className="flex flex-col gap-5">
      {withTaste && (
        <Group label="Taste" icon={<Compass className="size-4" strokeWidth={1.5} />}>
          <Chips>
            <ToggleChip
              pressed={!value.taste}
              onClick={() => onChange({ taste: undefined })}
            >
              All tastes
            </ToggleChip>
            {tasteArchetypes.map((a) => (
              <ToggleChip
                key={a.name}
                pressed={value.taste === a.name}
                disabled={
                  value.taste !== a.name && !countWith({ taste: a.name })
                }
                onClick={() =>
                  onChange({
                    taste: value.taste === a.name ? undefined : a.name,
                  })
                }
              >
                {a.name}
              </ToggleChip>
            ))}
          </Chips>
        </Group>
      )}

      {withMood && (
        <Group label="Mood" icon={<Heart className="size-4" strokeWidth={1.5} />} fromWords={fromWords.feeling}>
          <Chips>
            {feelings.map((f) => (
              <ToggleChip
                key={f.id}
                pressed={value.feeling === f.id}
                disabled={
                  value.feeling !== f.id && !countWith({ feeling: f.id })
                }
                onClick={() =>
                  onChange({
                    feeling: value.feeling === f.id ? undefined : f.id,
                  })
                }
              >
                <FeelingIcon id={f.id} />
                {feelingName(f.id)}
              </ToggleChip>
            ))}
          </Chips>
        </Group>
      )}

      <Group label="Where" icon={<MapPin className="size-4" strokeWidth={1.5} />} fromWords={fromWords.country}>
        <Chips>
          <ToggleChip
            pressed={!value.country}
            onClick={() => onChange({ country: undefined })}
          >
            Anywhere
          </ToggleChip>
          {countries.map((c) => (
            <ToggleChip
              key={c}
              pressed={value.country === c}
              disabled={value.country !== c && !countWith({ country: c })}
              onClick={() =>
                onChange({ country: value.country === c ? undefined : c })
              }
            >
              {c}
            </ToggleChip>
          ))}
        </Chips>
      </Group>

      <Group label="Who" icon={<Users className="size-4" strokeWidth={1.5} />} fromWords={fromWords.guests}>
        {who ?? (
          <Stepper
            label="Guests"
            hint="Everyone who will sleep there"
            value={value.guests ?? 0}
            max={30}
            onChange={(n) => onChange({ guests: n || undefined })}
          />
        )}
      </Group>

      <Group label="Bedrooms" icon={<BedDouble className="size-4" strokeWidth={1.5} />}>
        <Chips>
          <ToggleChip
            pressed={!value.bedrooms}
            onClick={() => onChange({ bedrooms: undefined })}
          >
            Any
          </ToggleChip>
          {bedroomSteps.map((b) => (
            <ToggleChip
              key={b}
              pressed={value.bedrooms === b}
              disabled={value.bedrooms !== b && !countWith({ bedrooms: b })}
              onClick={() =>
                onChange({ bedrooms: value.bedrooms === b ? undefined : b })
              }
            >
              {b}+
            </ToggleChip>
          ))}
        </Chips>
      </Group>

      <Group label="Budget per week" icon={<Wallet className="size-4" strokeWidth={1.5} />}>
        <Chips>
          <ToggleChip
            pressed={!value.price}
            onClick={() => onChange({ price: undefined })}
          >
            Any
          </ToggleChip>
          {priceBands.map((b) => (
            <ToggleChip
              key={b.id}
              pressed={value.price === b.id}
              disabled={value.price !== b.id && !countWith({ price: b.id })}
              onClick={() =>
                onChange({ price: value.price === b.id ? undefined : b.id })
              }
            >
              {b.label}
            </ToggleChip>
          ))}
        </Chips>
      </Group>

      <Group label="Must-haves" icon={<ListChecks className="size-4" strokeWidth={1.5} />}>
        <Chips>
          {mustHaves.map((m) => {
            const on = must.includes(m.id);
            return (
              <ToggleChip
                key={m.id}
                pressed={on}
                disabled={!on && !countWith({ must: [...must, m.id] })}
                onClick={() => toggleMust(m.id)}
              >
                {m.label}
              </ToggleChip>
            );
          })}
        </Chips>
      </Group>
    </div>
  );
};
