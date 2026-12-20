import type { SVGProps } from "react";
import { cn } from "../cn";

/** The mark as a solid on a 320x375 grid (an arched opening in a frame, its sill stepped): for drawing it filled, as the share card does. */
export const logoPath = "M0 0H320V320.5H160V375H0ZM54 320.5H160V266.5H266V160.5A106 106 0 0 0 54 160.5Z";

/** The same mark drawn as a line, on a 48x60 grid: the frame and the arched opening, each traced once. */
export const logoLinePath = "M0 0H48V44H36V52H24V60H0ZM8 52V24A16 16 0 0 1 40 24V36H36V44H24V52Z";

/** The brand mark in line (the archtaste line logo): one colour, a hairline that keeps its weight at any size. */
export const LogoMark = ({ className, ...props }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="-1 -1 50 62" aria-hidden="true" fill="none" className={cn("h-5 w-auto overflow-visible", className)} {...props}>
    <path d={logoLinePath} stroke="currentColor" strokeWidth={1.25} strokeLinejoin="miter" vectorEffect="non-scaling-stroke" />
  </svg>
);

export interface LogoProps {
  /** Show the "archtaste" wordmark next to the mark. */
  wordmark?: boolean;
  className?: string;
}

/** Inherits colour from its parent (currentColor), so it works on any surface. */
export const Logo = ({ wordmark = true, className }: LogoProps) => (
  <span className={cn("inline-flex items-center gap-2", className)}>
    <LogoMark />
    {wordmark ? <span className="text-small font-semibold tracking-tight">archtaste</span> : <span className="sr-only">archtaste</span>}
  </span>
);
