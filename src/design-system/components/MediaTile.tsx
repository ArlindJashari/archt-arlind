import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../cn";

export interface MediaTileProps {
  src: string;
  alt?: string;
  title?: string;
  meta?: ReactNode;
  to?: string;
  /** Width / height. Tiles in a row deliberately vary: 0.86 (portrait) to 1.35 (landscape). */
  ratio?: number;
  /** Fixed width. Omit to let the parent decide. */
  width?: number | string;
  priority?: boolean;
  className?: string;
}

/** Rounded image with a two-line caption (name, then meta). The core "browse" unit. */
export const MediaTile = ({ src, alt = "", title, meta, to, ratio = 1, width, priority, className }: MediaTileProps) => {
  const body = (
    <>
      <div className="overflow-hidden rounded-tile bg-canvas-sunk" style={{ aspectRatio: String(ratio) }}>
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105"
        />
      </div>
      {(title || meta) && (
        <div className="mt-2.5 min-w-0">
          {title && <p className="truncate text-small font-semibold leading-snug">{title}</p>}
          {meta && <p className="truncate text-caption leading-snug text-ink-subtle">{meta}</p>}
        </div>
      )}
    </>
  );
  const classes = cn("group block shrink-0 text-ink", className);
  const style = width !== undefined ? { width } : undefined;
  return to ? (
    <Link to={to} className={classes} style={style}>
      {body}
    </Link>
  ) : (
    <div className={classes} style={style}>
      {body}
    </div>
  );
};
