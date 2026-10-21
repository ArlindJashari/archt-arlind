import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

export interface ChoiceCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

/** A full-width selectable answer (quiz options, radio-like lists). */
export const ChoiceCard = forwardRef<HTMLButtonElement, ChoiceCardProps>(({ selected = false, className, type, ...props }, ref) => (
  <button
    ref={ref}
    type={type ?? "button"}
    aria-pressed={selected}
    className={cn(
      "w-full rounded-card border p-5 text-left text-body transition-colors duration-base ease-ds-out",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      selected ? "border-ink bg-canvas-sunk" : "border-ink/15 hover:border-ink/40 hover:bg-canvas-sunk",
      className
    )}
    {...props}
  />
));
ChoiceCard.displayName = "ChoiceCard";
