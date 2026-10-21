import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";

const badge = cva("inline-grid shrink-0 place-items-center transition-colors duration-base ease-ds-out", {
  variants: {
    shape: { circle: "rounded-full", square: "rounded-control" },
    size: { md: "size-12 [&_svg]:size-5", lg: "size-16 [&_svg]:size-6" },
    tone: {
      /** Filled with the page surface; for use on sunk sections. */
      canvas: "bg-canvas text-ink",
      /** Hairline; fills with ink when the parent group is hovered. */
      outline: "border border-ink/15 text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-canvas",
    },
  },
  defaultVariants: { shape: "square", size: "md", tone: "outline" },
});

export interface IconBadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badge> {}

/** A container for a single line icon. Put the icon (lucide, strokeWidth 1.5) in as the child. */
export const IconBadge = ({ shape, size, tone, className, ...props }: IconBadgeProps) => (
  <span aria-hidden="true" className={cn(badge({ shape, size, tone }), className)} {...props} />
);
