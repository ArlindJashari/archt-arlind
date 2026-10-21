import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";
import { Text } from "./Text";

const header = cva("mb-10 flex gap-6 md:mb-14", {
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
export const SectionHeader = ({ title, lead, action, aside, align, tone = "ink", className }: SectionHeaderProps) => (
  <div className={cn(header({ align }), className)}>
    <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
      <Text variant="headline" as="h2" balance tone={tone === "ink" ? "ink" : "inverse"}>
        {title}
      </Text>
      {lead && (
        <Text variant="body" tone={tone === "ink" ? "soft" : "inverse"} className={cn("mt-3", tone === "inverse" && "opacity-70")}>
          {lead}
        </Text>
      )}
      {action && (
        <Link to={action.to} className="mt-4 inline-block text-small font-semibold transition-opacity duration-base hover:opacity-60">
          {action.label}
        </Link>
      )}
    </div>
    {aside}
  </div>
);
