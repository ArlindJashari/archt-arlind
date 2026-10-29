import { Children, isValidElement, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../cn";

export interface PinTileProps {
  src: string;
  alt?: string;
  title: string;
  /** One short line under the title (e.g. location · taste). */
  meta?: ReactNode;
  /** Short facts joined with dots under the meta (e.g. guests, bedrooms, a standout amenity). */
  facts?: string[];
  /** Emphasised last line (e.g. the price). */
  price?: ReactNode;
  /** Small label in the top corner, also hover-only (e.g. a taste or a price). */
  tag?: ReactNode;
  to: string;
  /** Width / height. Vary it between tiles to get the masonry rhythm: 0.66 (tall) to 1.2 (wide). */
  ratio?: number;
  priority?: boolean;
  /** Title and meta sit under the photo, always visible; the hover keeps the facts, price and tag. For straight grids. */
  captionBelow?: boolean;
  className?: string;
}

const hoverOnly = "opacity-0 transition-opacity duration-base ease-ds-out group-hover:opacity-100 group-focus-visible:opacity-100";

/**
 * Image-only tile for masonry grids (`PinGrid`). Its caption stays hidden until hover or keyboard focus,
 * so the grid reads as pure photography. With `captionBelow` the name and place sit under the photo instead.
 */
export const PinTile = ({ src, alt = "", title, meta, facts, price, tag, to, ratio = 0.8, priority, captionBelow, className }: PinTileProps) =>
  captionBelow ? (
    <Link to={to} className={cn("group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink", className)}>
      <div className="relative overflow-hidden rounded-tile bg-canvas-sunk text-on-image" style={{ aspectRatio: String(ratio) }}>
        <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" />
        <div className={cn("absolute inset-0 bg-gradient-to-t from-deep/70 via-deep/10 to-transparent", hoverOnly)} />
        {tag && <span className={cn("absolute left-3 top-3 rounded-full bg-canvas/90 px-2.5 py-1 text-micro font-semibold text-ink", hoverOnly)}>{tag}</span>}
        <div className="absolute inset-x-4 bottom-4 translate-y-2 opacity-0 transition-[opacity,transform] duration-base ease-ds-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          {facts && facts.length > 0 && <p className="line-clamp-2 text-caption leading-snug text-on-image/85">{facts.join(" · ")}</p>}
          {price && <p className="mt-1 truncate text-small font-semibold leading-snug">{price}</p>}
        </div>
      </div>
      <p className="mt-4 truncate text-title font-semibold">{title}</p>
      {meta && <p className="mt-0.5 truncate text-small text-ink-soft">{meta}</p>}
    </Link>
  ) : (
  <Link
    to={to}
    className={cn(
      "group relative mb-3 block overflow-hidden rounded-tile bg-canvas-sunk text-on-image md:mb-4",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      className
    )}
    style={{ aspectRatio: String(ratio) }}
  >
    <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" />
    <div className="absolute inset-0 bg-gradient-to-t from-deep/80 via-deep/20 to-transparent opacity-0 transition-opacity duration-base ease-ds-out group-hover:opacity-100 group-focus-visible:opacity-100" />
    {tag && (
      <span className="absolute left-3 top-3 rounded-full bg-canvas/90 px-2.5 py-1 text-micro font-semibold text-ink opacity-0 transition-opacity duration-base ease-ds-out group-hover:opacity-100 group-focus-visible:opacity-100">
        {tag}
      </span>
    )}
    <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-[opacity,transform] duration-base ease-ds-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
      <p className="truncate text-small font-semibold leading-snug">{title}</p>
      {meta && <p className="truncate text-caption leading-snug text-on-image/80">{meta}</p>}
      {facts && facts.length > 0 && <p className="mt-1 line-clamp-2 text-caption leading-snug text-on-image/80">{facts.join(" · ")}</p>}
      {price && <p className="mt-1.5 truncate text-small font-semibold leading-snug">{price}</p>}
    </div>
  </Link>
  );

const columnCount = () => (window.matchMedia("(min-width: 1024px)").matches ? 4 : window.matchMedia("(min-width: 768px)").matches ? 3 : 2);

/**
 * Pinterest-style masonry: tiles are dealt into columns (2, 3 from md, 4 from lg) and keep their own heights.
 * Each column scrolls at its own slight speed (`shifts`, px; see ScrollMotion's `data-parallax-shift`).
 */
export const PinGrid = ({
  children,
  end,
  className,
  shifts = [0, 36, 12, 52],
}: {
  children: ReactNode;
  /** A closing card (e.g. a call to action) placed in the shortest column and stretched to the bottom, so the grid always ends flush. */
  end?: ReactNode;
  className?: string;
  shifts?: number[];
}) => {
  const [count, setCount] = useState(columnCount);
  useEffect(() => {
    const onResize = () => setCount(columnCount());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Deal each tile to the shortest column so far (a tile's height is 1 / its ratio), like real masonry.
  const columns: ReactNode[][] = Array.from({ length: count }, () => []);
  const heights = Array<number>(count).fill(0);
  Children.toArray(children).forEach((child) => {
    const ratio = isValidElement<{ ratio?: number }>(child) ? (child.props.ratio ?? 0.8) : 1;
    const c = heights.indexOf(Math.min(...heights));
    columns[c].push(child);
    heights[c] += 1 / ratio;
  });
  const shortest = heights.indexOf(Math.min(...heights));
  return (
    <div className={cn("flex gap-3 md:gap-4", end ? "items-stretch" : "items-start", className)}>
      {columns.map((col, c) => (
        // With a closing card the grid ends flush: the card fills the shortest column and the last photo of
        // every other column grows to the bottom. Column drift would break that line, so it is off then.
        <div
          key={c}
          className={cn("flex min-w-0 flex-1 flex-col", end && c !== shortest && "[&>*:last-child]:grow")}
          data-parallax-shift={(!end && shifts[c % shifts.length]) || undefined}
        >
          {col}
          {end && c === shortest && <div className="mb-3 flex min-h-56 flex-1 md:mb-4">{end}</div>}
        </div>
      ))}
    </div>
  );
};
