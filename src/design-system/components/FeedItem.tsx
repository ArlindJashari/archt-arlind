import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { cn } from "../cn";
import { Button } from "./Button";
import { Text } from "./Text";

export interface FeedItemProps {
  image: string;
  title: string;
  subtitle: string;
  /** Round crop beside the title. Defaults to the photograph itself. */
  avatar?: string;
  /** Quiet line on the left of the foot (price, count). */
  meta?: ReactNode;
  /** Label of the button on the right of the foot; needs `to`. */
  action?: string;
  to?: string;
  /** Over the photograph, top left. */
  badge?: ReactNode;
  priority?: boolean;
  className?: string;
}

/**
 * One entry of the phone feed: who it is, the photograph edge to edge, then the foot with its way in. It pulls out
 * of the page gutter, so place it directly inside a `Container`. Phones only: wider screens use a grid.
 */
export const FeedItem = ({ image, title, subtitle, avatar, meta, action, to, badge, priority, className }: FeedItemProps) => {
  const head = (
    <>
      <span className="size-10 shrink-0 overflow-hidden bg-canvas-sunk">
        <img src={avatar ?? image} alt="" loading="lazy" className="size-full object-cover" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-body font-semibold leading-5">{title}</span>
        <span className="block truncate text-small leading-5 text-ink-soft">{subtitle}</span>
      </span>
    </>
  );
  const photo = <img src={image} alt="" loading={priority ? "eager" : "lazy"} className="size-full object-cover" />;
  const row = "flex items-center gap-3 px-gutter py-3";
  const frame = "relative block aspect-[3/4] overflow-hidden bg-canvas-sunk";
  return (
    <article className={cn("-mx-[var(--ds-gutter)] text-ink", className)}>
      {to ? (
        <Link to={to} className={row}>
          {head}
        </Link>
      ) : (
        <div className={row}>{head}</div>
      )}
      {to ? (
        <Link to={to} tabIndex={-1} aria-hidden className={frame}>
          {photo}
          {badge}
        </Link>
      ) : (
        <div className={frame}>
          {photo}
          {badge}
        </div>
      )}
      {(meta || (action && to)) && (
        <div className="flex items-center justify-between gap-3 px-gutter pt-3">
          <Text as="span" variant="small" tone="soft" className="min-w-0 truncate">
            {meta}
          </Text>
          {action && to && (
            <Button asChild size="sm" className="h-10 shrink-0">
              <Link to={to}>
                {action}
                <span className="sr-only">: {title}</span>
              </Link>
            </Button>
          )}
        </div>
      )}
    </article>
  );
};
