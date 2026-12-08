import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../cn";
import { Text } from "./Text";

/** A listing page's opening, after Soho Home: the name and a few words about it, centred. */
export const ListingHeader = ({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) => (
  <header className="mx-auto max-w-2xl px-6 py-8 text-center max-sm:py-5">
    {children}
    <Text as="h1" variant="lead" balance>
      {title}
    </Text>
    {lead && (
      <Text as="p" variant="small" className="mt-4">
        {lead}
      </Text>
    )}
  </header>
);

/** Three portrait cards to a row on a desktop, two below, 24px apart. */
export const ListingGrid = ({ children, className }: { children: ReactNode; className?: string }) => (
  <ul className={cn("grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-6 md:gap-y-12 lg:grid-cols-3", className)}>{children}</ul>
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

/** A portrait photograph (395 by 482) with its name and details under it, left-aligned. */
export const ListingCard = ({ image, name, line, meta, to, badge, priority, className }: ListingCardProps) => {
  const body = (
    <>
      <span className="relative block aspect-[395/482] overflow-hidden bg-canvas-sunk">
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
