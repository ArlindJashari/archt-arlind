import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";
import { Chip } from "./Chip";
import { Text } from "./Text";

const header = cva("mb-stack flex gap-6", {
  variants: {
    align: {
      start: "items-end justify-between",
      center: "flex-col items-center text-center",
    },
  },
  defaultVariants: { align: "start" },
});

export interface SectionHeaderProps extends VariantProps<typeof header> {
  title: string;
  /** The title's second half, in softer ink. */
  rest?: string;
  /** Names the section: beside the title from `lg` (its title then starts on the second of three columns), above it on smaller screens. */
  label?: string;
  lead?: string;
  /** A quiet link under the lead, e.g. "See all villas →". */
  action?: { label: string; to: string };
  /** Right-aligned controls (carousel arrows). */
  aside?: ReactNode;
  /** Use "inverse" on the deep surface. */
  tone?: "ink" | "inverse";
  className?: string;
}

/** Title, optional lead and link, optional controls. Every section opens with one. */
export const SectionHeader = ({ title, rest, label, lead, action, aside, align, tone = "ink", className }: SectionHeaderProps) => (
  <div className={cn(header({ align }), label && "gap-4", label && align !== "center" && "flex-col items-start lg:grid lg:grid-cols-3 lg:gap-3", className)}>
    {label && (
      <Chip size="md" className="w-fit">
        {label}
      </Chip>
    )}
    <div className={cn("min-w-0 max-w-2xl", align === "center" && "mx-auto", label && align !== "center" && "lg:col-span-2")}>
      <Text variant="headline" as="h2" balance tone={tone === "ink" ? "ink" : "inverse"}>
        {title}
        {rest && <span className={tone === "ink" ? "text-ink-soft" : "opacity-70"}> {rest}</span>}
      </Text>
      {lead && (
        <Text variant="body" tone={tone === "ink" ? "soft" : "inverse"} className={cn("mt-4", tone === "inverse" && "opacity-70")}>
          {lead}
        </Text>
      )}
      {action && (
        <Link to={action.to} className="mt-4 inline-block text-small font-medium transition-opacity duration-base hover:opacity-60">
          {action.label}
        </Link>
      )}
    </div>
    {aside}
  </div>
);
