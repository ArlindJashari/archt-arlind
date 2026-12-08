import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";
import { Eyebrow } from "./Eyebrow";
import { Text } from "./Text";

const title = cva("", {
  variants: {
    size: {
      /** Most pages. */
      default: "max-w-3xl",
      /** Short, bold statements: a villa name, "Plan my stay", 404. */
      xl: "max-w-[16ch]",
    },
  },
  defaultVariants: { size: "default" },
});

export interface PageHeaderProps extends VariantProps<typeof title> {
  title: ReactNode;
  eyebrow?: string;
  lead?: string;
  /** Quiet "← Back" link above the eyebrow. */
  back?: { label: string; to: string };
  /** Extra line under the lead (counts, location, chips). */
  meta?: ReactNode;
  align?: "start" | "center";
  className?: string;
}

/** The opening block of every inner page: back link, eyebrow, title, lead, meta. */
export const PageHeader = ({ title: heading, eyebrow, lead, back, meta, size, align = "start", className }: PageHeaderProps) => (
  <header className={cn("mb-12 max-sm:mb-6 md:mb-16", align === "center" && "text-center", className)}>
    {back && (
      <Link to={back.to} className="mb-6 inline-block text-small font-semibold transition-opacity duration-base hover:opacity-60">
        ← {back.label}
      </Link>
    )}
    {eyebrow && (
      <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
    )}
    <Text variant={size === "xl" ? "display-xl" : "headline"} as="h1" balance className={cn(title({ size }), "max-sm:text-title max-sm:font-bold", align === "center" && "mx-auto")}>
      {heading}
    </Text>
    {lead && (
      <Text variant="body" tone="soft" className={cn("mt-5 max-w-xl max-sm:mt-2 max-sm:text-small", align === "center" && "mx-auto")}>
        {lead}
      </Text>
    )}
    {meta && <div className="mt-5">{meta}</div>}
  </header>
);
