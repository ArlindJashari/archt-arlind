import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

export interface ToggleChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  pressed?: boolean;
  /** md: compact filter rows. lg: category pills with an icon, a section's primary filter (40px, standard control height). */
  size?: "md" | "lg";
}

/** A filter. Hairline when off, ink-filled when on. Exposes aria-pressed. */
export const ToggleChip = forwardRef<HTMLButtonElement, ToggleChipProps>(({ pressed = false, size = "md", className, type, ...props }, ref) => (
  <button
    ref={ref}
    type={type ?? "button"}
    aria-pressed={pressed}
    className={cn(
      "inline-flex items-center whitespace-nowrap rounded-full transition-colors duration-base ease-ds-out",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      // Disabled: an option that would leave nothing to show.
      "disabled:pointer-events-none disabled:opacity-35",
      size === "md" && "h-9 gap-2 border px-4 text-small font-medium [&_svg]:size-4",
      size === "md" && (pressed ? "border-ink bg-ink text-canvas" : "border-ink/15 text-ink hover:border-ink/40"),
      size === "lg" && "h-10 gap-2 border px-4 text-small font-semibold [&_svg]:size-4",
      size === "lg" && (pressed ? "border-ink bg-ink text-canvas" : "border-ink text-ink hover:bg-ink/5"),
      className
    )}
    {...props}
  />
));
ToggleChip.displayName = "ToggleChip";
