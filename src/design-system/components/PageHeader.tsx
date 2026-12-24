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
  <header className={cn("mb-stack", align === "center" && "text-center", className)}>
    {back && (
      <Link to={back.to} className="mb-6 inline-block text-small font-medium transition-opacity duration-base hover:opacity-60">
        ← {back.label}
      </Link>
    )}
    {eyebrow && (
      <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
    )}
    <Text variant={size === "xl" ? "display-xl" : "display"} as="h1" balance className={cn(title({ size }), align === "center" && "mx-auto")}>
      {heading}
    </Text>
    {lead && (
      <Text variant="body" tone="soft" className={cn("mt-4 max-w-xl", align === "center" && "mx-auto")}>
        {lead}
      </Text>
    )}
    {meta && <div className="mt-4">{meta}</div>}
  </header>
);
