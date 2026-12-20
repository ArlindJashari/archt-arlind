import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../cn";
import { Text } from "./Text";

/** A listing page's opening, after Soho Home: the name and a few words about it, centred. */
export const ListingHeader = ({ title, lead, children, quietTitle }: { title: string; lead?: ReactNode; children?: ReactNode; /** Phones: the title is for screen readers only (a lit tab already shows it). */ quietTitle?: boolean }) => (
  <header className="mx-auto max-w-2xl px-gutter py-8 text-center max-sm:py-5">
    {children}
    <Text as="h1" variant="lead" balance className={cn(quietTitle && "max-sm:sr-only")}>
      {title}
    </Text>
    {lead && (
      <Text as="p" variant="small" className={cn("mt-4", quietTitle && "max-sm:mt-0")}>
        {lead}
      </Text>
    )}
  </header>
);

/** Soho House's listing grid: four squares to a row on a desktop, three on a tablet, two on a phone, 12px apart. */
export const ListingGrid = ({ children, className }: { children: ReactNode; className?: string }) => (
  <ul className={cn("grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4", className)}>{children}</ul>
);

export interface ListingCardProps {
  image: string;
  name: string;
  /** The line under the name (a price). */
  line?: ReactNode;
  /** Small light words under that. */
  meta?: ReactNode;
  to?: string;
  badge?: ReactNode;
  priority?: boolean;
  className?: string;
}

/** A square photograph with its name and details under it, left-aligned. */
export const ListingCard = ({ image, name, line, meta, to, badge, priority, className }: ListingCardProps) => {
  const body = (
    <>
      <span className="relative block aspect-square overflow-hidden bg-canvas-sunk">
        <img src={image} alt="" loading={priority ? "eager" : "lazy"} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
        {badge && (
          <Text as="span" variant="caption" className="absolute left-3 top-3 bg-canvas px-2 py-1">
            {badge}
          </Text>
        )}
      </span>
      <Text as="span" variant="small" className="mt-3 block underline-offset-4 group-hover:underline">
        {name}
      </Text>
      {line && (
        <Text as="span" variant="small" className="mt-2 block">
          {line}
        </Text>
      )}
      {meta && (
        <Text as="span" variant="caption" tone="soft" className="mt-2 block font-light">
          {meta}
        </Text>
      )}
    </>
  );
  return (
    <li className={cn("min-w-0", className)}>
      {to ? (
        <Link to={to} className="group block">
          {body}
        </Link>
      ) : (
        <article className="group">{body}</article>
      )}
    </li>
  );
};
