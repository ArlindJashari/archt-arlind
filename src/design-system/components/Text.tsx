import { createElement, forwardRef, type ElementType, type HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";

const text = cva("", {
  variants: {
    variant: {
      "display-xl": "text-display-xl font-serif",
      display: "text-display font-serif",
      headline: "text-headline font-serif",
      menu: "text-menu font-serif",
      lead: "font-serif text-lead",
      title: "text-title font-serif",
      body: "text-body",
      small: "text-small",
      caption: "text-caption",
      micro: "text-micro",
    },
    tone: {
      ink: "text-ink",
      soft: "text-ink-soft",
      subtle: "text-ink-subtle",
      ghost: "text-ink-ghost",
      inverse: "text-on-deep",
      image: "text-on-image",
      /** Take the colour from the parent (used when the same copy is drawn on two surfaces). */
      inherit: "",
    },
    weight: {
      default: "",
      /** Two weights only: regular to read, medium for names, labels and controls. */
      regular: "font-normal",
      medium: "font-medium",
    },
    balance: { true: "text-balance", false: "" },
  },
  defaultVariants: { variant: "body", tone: "ink", weight: "default", balance: false },
});

const defaultTag: Record<NonNullable<VariantProps<typeof text>["variant"]>, ElementType> = {
  "display-xl": "h1",
  display: "h2",
  headline: "h2",
  menu: "p",
  lead: "p",
  title: "h3",
  body: "p",
  small: "p",
  caption: "p",
  micro: "p",
};

export interface TextProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof text> {
  as?: ElementType;
}

/** The only way to set type. Pick a role (variant) and a tone; never size or colour text by hand. */
export const Text = forwardRef<HTMLElement, TextProps>(({ as, variant = "body", tone, weight, balance, className, ...props }, ref) =>
  createElement(as ?? defaultTag[variant ?? "body"], {
    ref,
    className: cn(text({ variant, tone, weight, balance }), className),
    ...props,
  })
);
Text.displayName = "Text";

type Preset = Omit<TextProps, "variant">;
export const DisplayXL = (p: Preset) => <Text variant="display-xl" balance {...p} />;
export const Display = (p: Preset) => <Text variant="display" tone="ghost" {...p} />;
export const Headline = (p: Preset) => <Text variant="headline" balance {...p} />;
export const Title = (p: Preset) => <Text variant="title" {...p} />;
export const Body = (p: Preset) => <Text variant="body" tone="soft" {...p} />;
export const Caption = (p: Preset) => <Text variant="caption" tone="subtle" {...p} />;
/** Small section label, e.g. "Popular". */
export const Label = (p: Preset) => <Text variant="small" weight="medium" {...p} />;
