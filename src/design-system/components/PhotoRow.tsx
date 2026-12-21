import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { cn } from "../cn";
import { Text } from "./Text";

export interface PhotoCard {
  id: string;
  image: string;
  name?: string;
  meta?: string;
  to?: string;
  onClick?: () => void;
}

const arrow = "flex size-9 items-center justify-center transition-opacity hover:opacity-60";

/**
 * A titled, sideways row of portrait cards (330 by 403 on a desktop), arrows beside the title, after Soho Home's
 * "Inspired by" row (`square`: its category row, on the plain page). A card is a link or a button; name and a line under the photograph.
 */
export const PhotoRow = ({ title, aside, items, square }: { title: string; aside?: React.ReactNode; items: PhotoCard[]; square?: boolean }) => {
  const row = useRef<HTMLUListElement>(null);
  const go = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.75, behavior: "smooth" });
  return (
    <section className={square ? "py-12" : "bg-canvas-sunk py-12 md:py-20"}>
      <div className="mb-5 flex items-center justify-between gap-4 px-gutter">
        <Text as="h2" variant="title">
          {title}
        </Text>
        <div className="flex shrink-0 items-center gap-2">
          {aside}
          <button type="button" onClick={() => go(-1)} aria-label="Previous" className={arrow}>
            <ChevronLeft className="size-5" strokeWidth={1.25} />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next" className={arrow}>
            <ChevronRight className="size-5" strokeWidth={1.25} />
          </button>
        </div>
      </div>
      <ul ref={row} className="no-scrollbar flex gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-gutter">
        {items.map((c) => {
          const body = (
            <>
              <span className={cn("block overflow-hidden rounded-tile", square ? "aspect-square bg-canvas-sunk" : "aspect-[330/403] bg-canvas")}>
                <img src={c.image} alt={c.name ?? ""} loading="lazy" className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" />
              </span>
              {c.name && (
                <Text as="span" variant={square ? "body" : "small"} weight="medium" className="mt-3 block underline-offset-4 group-hover:underline">
                  {c.name}
                </Text>
              )}
              {c.meta && (
                <Text as="span" variant="caption" tone="soft" className="mt-1 block">
                  {c.meta}
                </Text>
              )}
            </>
          );
          return (
            <li key={c.id} className={cn("w-[72vw] shrink-0 sm:w-[40vw]", square ? "lg:w-[27vw]" : "lg:w-[25.8vw]")}>
              {c.to ? (
                <Link to={c.to} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
                  {body}
                </Link>
              ) : (
                <button type="button" onClick={c.onClick} aria-label={c.name ? undefined : "Open photo"} className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};
