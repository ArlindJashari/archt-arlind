import { forwardRef, type HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";

const chip = cva("inline-flex items-center gap-1.5 whitespace-nowrap font-semibold rounded-chip", {
  variants: {
    variant: {
      solid: "bg-ink text-canvas",
      soft: "bg-canvas-sunk text-ink",
      outline: "border border-ink/15 text-ink",
      /** On photography. */
      inverse: "bg-canvas text-ink",
    },
    size: { sm: "px-2 py-0.5 text-label", md: "px-3 py-1.5 text-caption" },
  },
  defaultVariants: { variant: "soft", size: "md" },
});

export interface ChipProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof chip> {}

export const Chip = forwardRef<HTMLSpanElement, ChipProps>(({ className, variant, size, ...props }, ref) => (
  <span ref={ref} className={cn(chip({ variant, size }), className)} {...props} />
));
Chip.displayName = "Chip";
