import { createElement, type ElementType, type HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";

/** Page-width wrapper with the standard gutter. */
export const Container = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mx-auto w-full max-w-container px-gutter", className)} {...props} />
);

const surface = cva("", {
  variants: {
    tone: {
      canvas: "bg-canvas text-ink",
      sunk: "bg-canvas-sunk text-ink",
      deep: "bg-deep text-on-deep",
    },
  },
  defaultVariants: { tone: "canvas" },
});

export interface SectionProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof surface> {
  as?: ElementType;
  /** Remove vertical padding (for full-bleed heroes). */
  flush?: boolean;
}

/** A vertical slice of a page: surface + rhythm. Pages are stacks of Sections. */
export const Section = ({ as = "section", tone, flush, className, children, ...props }: SectionProps) =>
  createElement(as, { className: cn(surface({ tone }), !flush && "py-section", className), ...props }, children);

export interface StageProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof surface> {
  /** Float the content on the taupe backdrop as a rounded card (the reference "board" look). Off by default: full-bleed. */
  framed?: boolean;
}

/** A full-viewport composition surface (heroes, menus). */
export const Stage = ({ tone, framed, className, children, ...props }: StageProps) =>
  framed ? (
    <div className="bg-backdrop p-[var(--ds-gutter)]" {...props}>
      <div className={cn(surface({ tone }), "relative overflow-hidden rounded-frame", className)}>{children}</div>
    </div>
  ) : (
    <div className={cn(surface({ tone }), "relative overflow-hidden", className)} {...props}>
      {children}
    </div>
  );
