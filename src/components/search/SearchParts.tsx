import type { ReactNode } from "react";
import { ChevronDown, Minus, Plus, Users, X } from "lucide-react";
import { Text, cn } from "@/design-system";

/**
 * The pieces a search is drawn with, shared by the hero's search and Collections so both read the same: what
 * was understood as removable tokens, quiet pill controls that open a row of choices, the results' heading and
 * the villa grid. (They keep the focus where it is when pressed, so the hero's line stays in use.)
 */

const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault();
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** Something understood, as a removable token; what is ruled out is drawn in outline, apart from what is asked. */
export const Token = ({ label, icon, negative, compact, onClear }: { label: string; icon?: ReactNode; negative?: boolean; /** Stays 32px tall on a phone; the remove button keeps a 44px hit area. */ compact?: boolean; onClear: () => void }) => (
  <span
    className={cn(
      "inline-flex h-8 animate-ds-pop items-center gap-1.5 whitespace-nowrap pl-3 pr-1 text-caption font-semibold",
      !compact && "max-sm:h-11 max-sm:pr-0",
      negative ? "border border-ink/30 text-ink" : "bg-ink text-canvas"
    )}
  >
    {icon}
    {label}
    <button
      type="button"
      onMouseDown={keepFocus}
      onClick={onClear}
      aria-label={`Remove ${label}`}
      className={cn("flex size-6 items-center justify-center transition-colors duration-fast", compact ? "relative after:absolute after:-inset-2.5" : "max-sm:size-11", negative ? "hover:bg-ink/10" : "hover:bg-canvas/15")}
    >
      <X className="size-3" />
    </button>
  </span>
);

/** A thin rule between the tokens and the controls. */
export const BarDivider = () => <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-ink/15 sm:block" />;

/** A control: a quiet pill showing its value, opening a row of choices under the bar. */
export const Control = ({ label, value, open, onToggle, icon }: { label: string; value: ReactNode; open: boolean; onToggle: () => void; icon?: ReactNode }) => (
  <button
    type="button"
    aria-expanded={open}
    onClick={onToggle}
    onMouseDown={keepFocus}
    className={cn(
      "inline-flex h-9 items-center gap-2 border px-3.5 max-sm:h-11 text-small transition-colors duration-base ease-ds-out",
      focusRing,
      open ? "border-ink bg-ink text-canvas" : "border-ink/15 hover:border-ink/40"
    )}
  >
    {icon}
    <span className={open ? "text-canvas/70" : "text-ink-soft"}>{label}</span>
    {value !== undefined && <span className="font-semibold">{value}</span>}
    <ChevronDown className={cn("size-3.5 transition-transform duration-base ease-ds-out", open && "rotate-180")} />
  </button>
);

/**
 * One of a control's choices. Never disabled: a choice that would leave no villa with the others (`empty`) is
 * drawn in a dashed outline and says so, but can still be picked, and the page then says what to loosen.
 */
export const ChoiceChip = ({ pressed, onClick, empty, children }: { pressed: boolean; onClick: () => void; empty?: boolean; children: ReactNode }) => (
  <button
    type="button"
    aria-pressed={pressed}
    title={empty && !pressed ? "No villas with your other choices" : undefined}
    onClick={onClick}
    onMouseDown={keepFocus}
    className={cn(
      "inline-flex h-8 animate-ds-pop items-center gap-1.5 border px-3 max-sm:h-11 max-sm:px-4 text-caption font-medium transition-colors duration-base ease-ds-out",
      focusRing,
      pressed ? "border-ink bg-ink text-canvas" : empty ? "border-dashed border-ink/25 text-ink-soft hover:border-ink/40 hover:text-ink" : "border-ink/15 hover:border-ink/40"
    )}
  >
    {children}
  </button>
);

/** The row of choices under an open control. */
export const Choices = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap gap-1.5">{children}</div>;

/** How many are coming, one at a time. */
export const GuestsStepper = ({ value, onChange }: { value?: number; onChange: (guests: number | null) => void }) => (
  <div className="inline-flex h-9 items-center gap-1 border border-ink/15 pl-3.5 pr-1 text-small max-sm:h-11">
    <span className="inline-flex items-center gap-1.5 text-ink-soft">
      <Users className="size-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
      Guests
    </span>
    <button
      type="button"
      aria-label="Fewer guests"
      disabled={!value}
      onMouseDown={keepFocus}
      onClick={() => onChange(value && value > 1 ? value - 1 : null)}
      className="ml-1 relative flex size-7 items-center justify-center max-sm:size-10 transition-colors duration-fast after:absolute after:-inset-1.5 after:content-[''] hover:bg-ink/5 disabled:opacity-30"
    >
      <Minus className="size-3.5" />
    </button>
    <span key={value ?? 0} className="w-5 animate-ds-pop text-center font-semibold tabular-nums">
      {value ?? "Any"}
    </span>
    <button
      type="button"
      aria-label="More guests"
      onMouseDown={keepFocus}
      onClick={() => onChange((value ?? 0) + 1)}
      className="relative flex size-7 items-center justify-center max-sm:size-10 transition-colors duration-fast after:absolute after:-inset-1.5 after:content-[''] hover:bg-ink/5"
    >
      <Plus className="size-3.5" />
    </button>
  </div>
);

/** The results' heading ("Villas that fit") with the count, or the price they start from, beside it. */
export const ResultsHeading = ({ title, aside }: { title: string; aside: ReactNode }) => (
  <div className="mb-4 flex items-baseline justify-between gap-3">
    <Text variant="title" className="animate-ds-rise">
      {title}
    </Text>
    <Text as="span" variant="caption" tone="soft" className="shrink-0">
      {aside}
    </Text>
  </div>
);

/** The villas, in a straight grid: one crop for every villa, rows that line up. */
/**
 * Villas in a grid. `tall` (Collections): the vibe cards' tall photographs, large: four to a row at most (three on
 * a tablet, two on a phone), so a short collection still fills the page with its houses.
 */
export const VillaGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">{children}</div>
);
