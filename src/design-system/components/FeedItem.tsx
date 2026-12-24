import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { cn } from "../cn";
import { buttonVariants } from "./Button";

export interface FeedItemProps {
  image: string;
  title: string;
  subtitle: string;
  /** The line to decide by (price, count), under the subtitle. */
  meta?: ReactNode;
  to?: string;
  /** The button's word, when the entry is a link. */
  action?: string;
  /** Over the photograph, top left. */
  badge?: ReactNode;
  priority?: boolean;
  className?: string;
}

/**
 * One entry of the phone feed: the photograph edge to edge, then its name, line and price with a button, so a
 * whole entry is read without scrolling. With `to`, the whole entry is the link. It pulls out of the page gutter, so place it
 * directly inside a `Container`. Phones only: wider screens use a grid.
 */
export const FeedItem = ({ image, title, subtitle, meta, to, action = "View", badge, priority, className }: FeedItemProps) => {
  const body = (
    <>
      <span className="relative block aspect-[4/3] overflow-hidden bg-canvas-sunk">
        <img src={image} alt="" loading={priority ? "eager" : "lazy"} className="size-full object-cover" />
        {badge}
      </span>
      <span className="flex items-center justify-between gap-4 px-gutter py-4">
        <span className="min-w-0">
          <span className="block truncate font-serif text-title">{title}</span>
          <span className="block truncate text-small text-ink-soft">{subtitle}</span>
          {meta && <span className="mt-1 block truncate text-small">{meta}</span>}
        </span>
        {/* Drawn as a button, but part of the entry's one link. */}
        {to && (
          <span aria-hidden className={buttonVariants({ variant: "outline" })}>
            {action}
          </span>
        )}
      </span>
    </>
  );
  return (
    <article className={cn("-mx-[var(--ds-gutter)] text-ink", className)}>
      {to ? (
        <Link to={to} className="block">
          {body}
        </Link>
      ) : (
        body
      )}
    </article>
  );
};
