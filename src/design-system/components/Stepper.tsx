import { Minus, Plus } from "lucide-react";
import { cn } from "../cn";
import { Text } from "./Text";

export interface StepperProps {
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
}

const stepClass = cn(
  "flex size-8 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors duration-base ease-ds-out",
  "hover:border-ink/50 disabled:pointer-events-none disabled:opacity-30",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
);

/** A counted quantity (guests, rooms): label and hint on the left, minus, value and plus on the right. */
export const Stepper = ({ label, hint, value, onChange, min = 0, max = 30, className }: StepperProps) => (
  <div role="group" aria-label={label} className={cn("flex items-center justify-between gap-4", className)}>
    <div className="min-w-0">
      <Text variant="small" weight="semibold">
        {label}
      </Text>
      {hint && (
        <Text variant="caption" tone="soft">
          {hint}
        </Text>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-3">
      <button type="button" className={stepClass} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`}>
        <Minus className="size-3.5" />
      </button>
      {/* Re-keyed so each change pops in. */}
      <Text key={value} as="span" variant="small" weight="semibold" aria-live="polite" className="w-5 animate-ds-pop text-center tabular-nums">
        {value}
      </Text>
      <button type="button" className={stepClass} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`More ${label.toLowerCase()}`}>
        <Plus className="size-3.5" />
      </button>
    </div>
  </div>
);
