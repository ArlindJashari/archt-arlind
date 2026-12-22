import { forwardRef, type HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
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
    size: { sm: "px-2 py-0.5 text-micro", md: "px-3 py-1.5 text-caption" },
  },
  defaultVariants: { variant: "soft", size: "md" },
});

export interface ChipProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof chip> {}

export const Chip = forwardRef<HTMLSpanElement, ChipProps>(({ className, variant, size, ...props }, ref) => (
  <span ref={ref} className={cn(chip({ variant, size }), className)} {...props} />
));
Chip.displayName = "Chip";

/** A chosen filter. The whole tag removes it: 40px tall with a 44px hit area. */
export const RemoveChip = ({ label, onRemove }: { label: string; onRemove: () => void }) => (
  <button
    type="button"
    onClick={onRemove}
    aria-label={`Remove ${label}`}
    className="relative inline-flex h-10 animate-ds-pop items-center gap-2 whitespace-nowrap rounded-chip border border-ink/15 bg-canvas-sunk pl-4 pr-3 text-small text-ink transition-colors duration-fast after:absolute after:inset-x-0 after:-inset-y-0.5 hover:border-ink/40 active:bg-ink/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
  >
    {label}
    <X aria-hidden className="size-4 text-ink-soft" strokeWidth={1.5} />
  </button>
);
