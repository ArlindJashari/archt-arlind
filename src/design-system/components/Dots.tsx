import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";

const dot = cva("rounded-full transition-all duration-base ease-ds-out", {
  variants: {
    /** pill: the active dot stretches. round: equal dots, sized by the parent's font-size (1em). */
    shape: { pill: "h-1.5", round: "size-[1em]" },
    tone: {
      image: "bg-on-image/50 data-[active=true]:bg-on-image",
      ink: "bg-ink/20 data-[active=true]:bg-ink",
    },
  },
  defaultVariants: { tone: "image", shape: "pill" },
});

export interface DotsProps extends VariantProps<typeof dot> {
  count: number;
  active: number;
  onSelect?: (index: number) => void;
  label?: string;
  className?: string;
}

/** Carousel pagination. The active dot stretches. */
export const Dots = ({ count, active, onSelect, tone, shape, label = "Slide", className }: DotsProps) => (
  <div className={cn("flex items-center", shape === "round" ? "gap-[1.15em]" : "gap-1.5", className)} role={onSelect ? "tablist" : undefined}>
    {Array.from({ length: count }, (_, i) => (
      <button
        key={i}
        type="button"
        disabled={!onSelect}
        role={onSelect ? "tab" : undefined}
        aria-label={`${label} ${i + 1}`}
        aria-selected={onSelect ? i === active : undefined}
        data-active={i === active}
        onClick={() => onSelect?.(i)}
        // When they can be pressed, each dot gets a thumb-sized target around it, without growing.
        className={cn(dot({ tone, shape }), shape === "pill" && (i === active ? "w-4" : "w-1.5"), "disabled:cursor-default", onSelect && "relative after:absolute after:-inset-[14px] after:content-['']")}
      />
    ))}
  </div>
);
