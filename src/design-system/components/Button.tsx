import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";

export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-semibold",
    "transition-[background-color,color,border-color,opacity] duration-base ease-ds-out",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        /** Primary action: ink fill. */
        solid: "bg-ink text-canvas hover:bg-ink/85",
        /** Primary action on photography or the deep surface: cream fill. */
        inverse: "bg-canvas text-ink hover:bg-canvas/90",
        /** Secondary action: hairline. */
        outline: "border border-ink/15 bg-transparent text-ink hover:border-ink/40",
        /** Tertiary: text only. */
        ghost: "bg-transparent text-ink hover:bg-ink/5",
      },
      size: {
        sm: "h-8 px-3.5 text-caption",
        md: "h-10 px-5 text-small",
        lg: "h-12 px-7 text-body",
        "icon-sm": "size-8 text-caption",
        icon: "size-10 text-small",
        "icon-lg": "size-12 text-body",
      },
      shape: { control: "rounded-control", pill: "", round: "rounded-full" },
    },
    defaultVariants: { variant: "solid", size: "md", shape: "control" },
  }
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Render the child element (e.g. a router Link) with button styling. */
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, shape, asChild, type, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} type={asChild ? undefined : (type ?? "button")} className={cn(buttonVariants({ variant, size, shape }), className)} {...props} />;
});
Button.displayName = "Button";
