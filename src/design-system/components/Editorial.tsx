import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../cn";
import { Text } from "./Text";

/* Soho Home's home page blocks: a photograph across the page, a terracotta feature and a words-beside-photograph split. */

/** The only call to action in these blocks: plain words, underlined on hover. */
export const TextLink = ({ to, children, onClick, className }: { to: string; children: ReactNode; onClick?: () => void; className?: string }) => (
  <Link to={to} onClick={onClick} className={cn("inline-flex min-h-11 items-center text-small font-medium underline-offset-4 hover:underline", className)}>
    {children}
  </Link>
);

/** A photograph edge to edge with a serif title over it, centred or at its foot. Give it a height. */
export const PhotoBanner = ({ media, place = "centre", className, children }: { media: ReactNode; place?: "centre" | "foot"; className?: string; children: ReactNode }) => (
  <section className={cn("relative isolate flex flex-col items-center overflow-hidden px-gutter text-center text-on-image", place === "foot" ? "justify-end pb-section" : "justify-center", className)}>
    <div className="absolute inset-0 -z-20">{media}</div>
    <div aria-hidden className={cn("absolute inset-0 -z-10", place === "foot" ? "bg-gradient-to-t from-night/70 via-night/10 to-night/30" : "bg-night/35")} />
    {children}
  </section>
);

/** Terracotta: a title, a square photograph and a few words on the left, a tall photograph on the right. */
export const FeatureSplit = ({ title, inset, media, children }: { title: string; inset: ReactNode; media: ReactNode; children: ReactNode }) => (
  <section className="grid bg-clay text-on-image md:grid-cols-2">
    <div className="flex flex-col justify-center px-gutter py-section md:px-[15%]">
      <Text as="h2" variant="headline" tone="inherit" balance>
        {title}
      </Text>
      <div className="mt-6 aspect-square w-full max-w-md">{inset}</div>
      <div className="mt-6 flex max-w-md flex-col items-start gap-3">{children}</div>
    </div>
    <div className="relative min-h-[28rem] md:min-h-[56rem]">
      <div className="absolute inset-0">{media}</div>
    </div>
  </section>
);

/** Words on the left, a square photograph on the right. */
export const TextSplit = ({ title, media, children }: { title: string; media: ReactNode; children: ReactNode }) => (
  <section className="grid items-center gap-block px-gutter py-section md:grid-cols-2">
    <div className="flex max-w-md flex-col items-start gap-3 md:pl-[9%]">
      <Text as="h2" variant="headline" balance>
        {title}
      </Text>
      {children}
    </div>
    <div className="aspect-square">{media}</div>
  </section>
);
