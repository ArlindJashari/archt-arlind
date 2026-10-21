import { Link } from "react-router-dom";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";

const list = cva("flex flex-col", {
  variants: { tone: { ink: "text-ink", inverse: "text-on-deep", image: "text-on-image" } },
  defaultVariants: { tone: "ink" },
});

export interface LinkListItem {
  label: string;
  to: string;
  /** Marks the current page: renders a "/" prefix. */
  active?: boolean;
}

export interface LinkListProps extends VariantProps<typeof list> {
  items: LinkListItem[];
  label?: string;
  /** "inherit" sizes the links from the parent's font-size (for scaled compositions). */
  size?: "fixed" | "inherit";
  className?: string;
}

/** The quiet stacked link list pinned to the bottom-left of a stage. */
export const LinkList = ({ items, tone, label = "Secondary", size = "fixed", className }: LinkListProps) => (
  <nav aria-label={label} className={cn(list({ tone }), className)}>
    {items.map((item) => (
      <Link
        key={item.to + item.label}
        to={item.to}
        aria-current={item.active ? "page" : undefined}
        className={cn(
          "w-fit font-medium transition-opacity duration-base hover:opacity-60",
          size === "fixed" ? "text-caption md:text-small" : "text-[length:1em]",
          // after the size class: tailwind-merge drops a leading class that precedes a font-size class
          "leading-[2.16]"
        )}
      >
        {item.active ? "/ " : ""}
        {item.label}
      </Link>
    ))}
  </nav>
);
