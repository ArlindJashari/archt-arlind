import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

export interface ToggleChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  pressed?: boolean;
}

/** A filter. Hairline when off, ink-filled when on. Exposes aria-pressed. */
export const ToggleChip = forwardRef<HTMLButtonElement, ToggleChipProps>(({ pressed = false, className, type, ...props }, ref) => (
  <button
    ref={ref}
    type={type ?? "button"}
    aria-pressed={pressed}
    className={cn(
      "inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-small font-medium transition-colors duration-base ease-ds-out",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink [&_svg]:size-4",
      pressed ? "border-ink bg-ink text-canvas" : "border-ink/15 text-ink hover:border-ink/40",
      className
    )}
    {...props}
  />
));
ToggleChip.displayName = "ToggleChip";
